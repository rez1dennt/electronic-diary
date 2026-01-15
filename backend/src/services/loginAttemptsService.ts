// loginAttemptsService.ts
import { Pool, RowDataPacket, ResultSetHeader } from 'mysql2/promise';
import crypto from 'crypto';
import { LoginAttempt, Session, ConfirmTokenResponse } from '../types';

export class LoginAttemptService {
    private pool: Pool;
    private attemptLifetimeMinutes: number;

    constructor(pool: Pool, attemptLifetimeMinutes = 10) {
        this.pool = pool;
        this.attemptLifetimeMinutes = attemptLifetimeMinutes;
    }

    private generateToken(length = 32): string {
        return crypto.randomBytes(length).toString('hex');
    }

    private generateCode(length = 6): string {
        return Array.from({ length }, () => Math.floor(Math.random() * 10)).join('');
    }

    private now(): Date {
        return new Date();
    }

    private expiresAt(): Date {
        const date = new Date();
        date.setMinutes(date.getMinutes() + this.attemptLifetimeMinutes);
        return date;
    }

    /**
     * Создаёт попытку входа и возвращает её
     */
    public async createAttempt(
        accountId: number | null, 
        platform: string
    ): Promise<LoginAttempt | null> {
        const connection = await this.pool.getConnection();
        
        try {
            const token = this.generateToken();
            const code = this.generateCode();
            const expiresAt = this.expiresAt();
            const createdAt = this.now();

            const [result] = await connection.execute<ResultSetHeader>(`
                INSERT INTO login_attempts
                (account_id, token, verification_code, status, provider_name, expires_at, created_at)
                VALUES (?, ?, ?, 'pending', ?, ?, ?)
            `, [accountId, token, code, platform, expiresAt, createdAt]);

            const attemptId = result.insertId;
            return await this.getByID(attemptId);
            
        } catch (error) {
            console.error('Error creating login attempt:', error);
            return null;
        } finally {
            connection.release();
        }
    }

    /**
     * Проверяет корректность token + code
     */
    public async validateAttempt(token: string, code: string): Promise<boolean> {
        const connection = await this.pool.getConnection();
        
        try {
            const [rows] = await connection.execute<RowDataPacket[]>(`
                SELECT * FROM login_attempts
                WHERE token = ? 
                AND verification_code = ? 
                AND status = 'pending' 
                AND expires_at > ?
            `, [token, code, this.now()]);
            
            return rows.length > 0;
        } finally {
            connection.release();
        }
    }

    /**
     * Проверяет подтверждение токена и возвращает сессию
     */
    public async checkConfirmToken(token: string): Promise<ConfirmTokenResponse> {
        const connection = await this.pool.getConnection();
        
        try {
            // Получаем попытку входа
            const [attemptRows] = await connection.execute<RowDataPacket[]>(
                'SELECT * FROM login_attempts WHERE token = ?',
                [token]
            );
            
            if (attemptRows.length === 0) {
                return { confirmed: false, message: 'Attempt not found' };
            }

            const attempt = attemptRows[0] as LoginAttempt;
            
            if (attempt.status !== 'confirmed') {
                return { confirmed: false, message: 'Attempt not confirmed yet' };
            }

            // Получаем сессию
            const [sessionRows] = await connection.execute<RowDataPacket[]>(
                'SELECT token FROM sessions WHERE id = ?',
                [attempt.session_id]
            );
            
            if (sessionRows.length === 0) {
                return { confirmed: false, message: 'Session not found' };
            }

            const session = sessionRows[0] as Session;
            
            return {
                confirmed: true,
                token: session.token
            };
        } finally {
            connection.release();
        }
    }

    /**
     * Проверяет, активна ли попытка входа
     */
    public async hasAttempt(token: string): Promise<boolean> {
        const connection = await this.pool.getConnection();
        
        try {
            const [rows] = await connection.execute<RowDataPacket[]>(`
                SELECT * FROM login_attempts
                WHERE token = ? 
                AND status = 'pending' 
                AND expires_at > ?
            `, [token, this.now()]);
            
            return rows.length > 0;
        } finally {
            connection.release();
        }
    }

    /**
     * Подтверждает попытку входа
     */
    public async confirmAttempt(token: string, providerId: number): Promise<number | null> {
        const connection = await this.pool.getConnection();
        
        try {
            await connection.beginTransaction();

            // Получаем ID активной попытки
            const [attemptRows] = await connection.execute<RowDataPacket[]>(`
                SELECT id FROM login_attempts 
                WHERE token = ? 
                AND status = 'pending' 
                AND expires_at > ?
                FOR UPDATE
            `, [token, this.now()]);

            if (attemptRows.length === 0) {
                await connection.rollback();
                return null;
            }

            const attemptId = attemptRows[0].id;

            // Обновляем статус
            const [updateResult] = await connection.execute<ResultSetHeader>(`
                UPDATE login_attempts 
                SET status = 'confirmed', 
                    provider_id = ?
                WHERE id = ?
            `, [providerId, attemptId]);

            if (updateResult.affectedRows === 0) {
                await connection.rollback();
                return null;
            }

            await connection.commit();
            return attemptId;
            
        } catch (error) {
            await connection.rollback();
            console.error('Error confirming attempt:', error);
            return null;
        } finally {
            connection.release();
        }
    }

    /**
     * Привязывает сессию к попытке входа
     */
    public async bindSession(attemptId: number, sessionId: number): Promise<boolean> {
        const connection = await this.pool.getConnection();
        
        try {
            await connection.beginTransaction();

            const [result] = await connection.execute<ResultSetHeader>(`
                UPDATE login_attempts 
                SET session_id = ?
                WHERE id = ? 
                AND status = 'confirmed'
            `, [sessionId, attemptId]);

            await connection.commit();
            return result.affectedRows > 0;
            
        } catch (error) {
            await connection.rollback();
            console.error('Error binding session:', error);
            return false;
        } finally {
            connection.release();
        }
    }

    /**
     * Получает валидную попытку по токену и коду
     */
    public async getValidAttempt(token: string, code: string): Promise<{ id: number } | null> {
        const connection = await this.pool.getConnection();
        
        try {
            const [rows] = await connection.execute<RowDataPacket[]>(`
                SELECT id FROM login_attempts 
                WHERE token = ? 
                AND verification_code = ? 
                AND status = 'pending' 
                AND expires_at > ?
            `, [token, code, this.now()]);
            
            return rows[0] ? { id: rows[0].id } : null;
        } finally {
            connection.release();
        }
    }

    /**
     * Удаляет попытку входа
     */
    public async revokeAttempt(id: number): Promise<boolean> {
        const connection = await this.pool.getConnection();
        
        try {
            const [result] = await connection.execute<ResultSetHeader>(
                'DELETE FROM login_attempts WHERE id = ?',
                [id]
            );
            
            return result.affectedRows > 0;
        } catch (error) {
            console.error('Error revoking attempt:', error);
            return false;
        } finally {
            connection.release();
        }
    }

    /**
     * Получает провайдера по токену
     */
    public async getProvider(token: string): Promise<string | null> {
        const connection = await this.pool.getConnection();
        
        try {
            const [rows] = await connection.execute<RowDataPacket[]>(
                'SELECT provider_name FROM login_attempts WHERE token = ?',
                [token]
            );
            
            return rows[0]?.provider_name || null;
        } finally {
            connection.release();
        }
    }

    /**
     * Получает ID попытки по токену
     */
    public async getIDByToken(token: string): Promise<number | null> {
        const connection = await this.pool.getConnection();
        
        try {
            const [rows] = await connection.execute<RowDataPacket[]>(
                'SELECT id FROM login_attempts WHERE token = ?',
                [token]
            );
            
            return rows[0]?.id || null;
        } finally {
            connection.release();
        }
    }

    /**
     * Получает попытку по ID
     */
    public async getByID(id: number): Promise<LoginAttempt | null> {
        const connection = await this.pool.getConnection();
        
        try {
            const [rows] = await connection.execute<RowDataPacket[]>(
                'SELECT * FROM login_attempts WHERE id = ?',
                [id]
            );
            
            return (rows[0] as LoginAttempt) || null;
        } catch (error) {
            console.error('Error fetching attempt by ID:', error);
            return null;
        } finally {
            connection.release();
        }
    }

    /**
     * Получает все попытки входа
     */
    public async getAll(): Promise<LoginAttempt[]> {
        const connection = await this.pool.getConnection();
        
        try {
            const [rows] = await connection.execute<RowDataPacket[]>(
                'SELECT * FROM login_attempts ORDER BY created_at DESC'
            );
            
            return rows as LoginAttempt[];
        } finally {
            connection.release();
        }
    }

    /**
     * Удаляет просроченные попытки
     */
    public async expireAttempts(): Promise<number> {
        const connection = await this.pool.getConnection();
        
        try {
            const [result] = await connection.execute<ResultSetHeader>(`
                DELETE FROM login_attempts
                WHERE expires_at <= ?
            `, [this.now()]);
            
            return result.affectedRows;
        } finally {
            connection.release();
        }
    }

    /**
     * Получает последнюю активную попытку для аккаунта
     */
    public async getLatestAttemptForAccount(accountId: number): Promise<LoginAttempt | null> {
        const connection = await this.pool.getConnection();
        
        try {
            const [rows] = await connection.execute<RowDataPacket[]>(`
                SELECT * FROM login_attempts
                WHERE account_id = ?
                AND expires_at > ?
                AND status = 'pending'
                ORDER BY created_at DESC
                LIMIT 1
            `, [accountId, this.now()]);
            
            return (rows[0] as LoginAttempt) || null;
        } finally {
            connection.release();
        }
    }

    /**
     * Обновляет код верификации
     */
    public async updateVerificationCode(attemptId: number): Promise<string | null> {
        const connection = await this.pool.getConnection();
        
        try {
            await connection.beginTransaction();

            const newCode = this.generateCode();
            const expiresAt = this.expiresAt();

            const [result] = await connection.execute<ResultSetHeader>(`
                UPDATE login_attempts
                SET verification_code = ?,
                    expires_at = ?
                WHERE id = ?
                AND status = 'pending'
            `, [newCode, expiresAt, attemptId]);

            await connection.commit();
            
            return result.affectedRows > 0 ? newCode : null;
            
        } catch (error) {
            await connection.rollback();
            console.error('Error updating verification code:', error);
            return null;
        } finally {
            connection.release();
        }
    }
}