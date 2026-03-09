// authSessions.ts
import crypto from 'crypto';
import { Pool, RowDataPacket, ResultSetHeader } from 'mysql2/promise';
import { Session } from '../types';

export class AuthSessionService {
    private pool: Pool;
    private sessionLifetimeHours: number;

    constructor(pool: Pool, sessionLifetimeHours = 24) {
        this.pool = pool;
        this.sessionLifetimeHours = sessionLifetimeHours;
    }

    private mapSessionRow(row: RowDataPacket): Session {
        return {
            id: row.id,
            session_uid: row.session_uid,
            account_id: row.account_id,
            token: row.token,
            expires_at: new Date(row.expires_at),
            created_at: new Date(row.created_at),
            is_active: row.is_active === 1,
        };
    }

    /**
     * Создает новую сессию для пользователя
     */
    public async createSession(user_id: number): Promise<Session | null> {
        const connection = await this.pool.getConnection();
        
        try {
            const session_uid = crypto.randomUUID();
            const token = crypto.randomBytes(32).toString('hex');
            
            // Вычисляем время истечения
            const expires_at = new Date();
            expires_at.setHours(expires_at.getHours() + this.sessionLifetimeHours);
            
            const created_at = new Date();

            const [result] = await connection.execute<ResultSetHeader>(`
                INSERT INTO sessions 
                (session_uid, account_id, token, expires_at, created_at, is_active)
                VALUES (?, ?, ?, ?, ?, 1)
            `, [session_uid, user_id, token, expires_at, created_at]);

            const id = result.insertId;

            return {
                id,
                session_uid,
                account_id: user_id,
                token,
                expires_at,
                created_at,
                is_active: true
            };
        } catch (err) {
            console.error('Error creating session:', err);
            return null;
        } finally {
            connection.release();
        }
    }

    /**
     * Проверяет валидность сессии по токену
     */
    public async validateSession(token: string): Promise<Session | null> {
        const connection = await this.pool.getConnection();
        
        try {
            const [rows] = await connection.execute<RowDataPacket[]>(`
                SELECT * FROM sessions 
                WHERE token = ? 
                AND is_active = 1 
                AND expires_at > NOW()
            `, [token]);

            if (rows.length === 0) {
                return null;
            }

            return this.mapSessionRow(rows[0]);
        } finally {
            connection.release();
        }
    }

    /**
     * Получает сессию по ID
     */
    public async getSessionById(session_id: number): Promise<Session | null> {
        const connection = await this.pool.getConnection();
        
        try {
            const [rows] = await connection.execute<RowDataPacket[]>(
                'SELECT * FROM sessions WHERE id = ?',
                [session_id]
            );

            if (rows.length === 0) {
                return null;
            }

            return this.mapSessionRow(rows[0]);
        } finally {
            connection.release();
        }
    }

    /**
     * Получает все активные сессии пользователя
     */
    public async getUserSessions(account_id: number): Promise<Session[]> {
        const connection = await this.pool.getConnection();
        
        try {
            const [rows] = await connection.execute<RowDataPacket[]>(`
                SELECT * FROM sessions 
                WHERE account_id = ? 
                AND is_active = 1
                ORDER BY created_at DESC
            `, [account_id]);

            return rows.map((row) => this.mapSessionRow(row));
        } finally {
            connection.release();
        }
    }

    /**
     * Отзывает активную сессию по токену
     */
    public async revokeSession(token: string): Promise<boolean> {
        const connection = await this.pool.getConnection();

        try {
            const [result] = await connection.execute<ResultSetHeader>(`
                UPDATE sessions
                SET is_active = 0
                WHERE token = ? AND is_active = 1
            `, [token]);

            return result.affectedRows > 0;
        } catch (err) {
            console.error('Error revoking session:', err);
            return false;
        } finally {
            connection.release();
        }
    }
}
