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

    /**
     * Создает новую сессию для пользователя
     */
    public async createSession(user_id: number): Promise<Session | null> {
        const connection = await this.pool.getConnection();
        
        try {
            const session_uid = crypto.randomUUID();
            const token = crypto.randomBytes(32).toString('hex');
            const refresh_token = crypto.randomBytes(32).toString('hex');
            
            // Вычисляем время истечения
            const expires_at = new Date();
            expires_at.setHours(expires_at.getHours() + this.sessionLifetimeHours);
            
            const created_at = new Date();

            const [result] = await connection.execute<ResultSetHeader>(`
                INSERT INTO sessions 
                (session_uid, account_id, token, refresh_token, token_type, expires_at, created_at)
                VALUES (?, ?, ?, ?, 'bearer', ?, ?)
            `, [session_uid, user_id, token, refresh_token, expires_at, created_at]);

            const id = result.insertId;

            return {
                id,
                session_uid,
                account_id: user_id,
                token,
                refresh_token,
                token_type: 'bearer',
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

            const row = rows[0];
            
            return {
                id: row.id,
                session_uid: row.session_uid,
                account_id: row.account_id,
                token: row.token,
                refresh_token: row.refresh_token,
                token_type: row.token_type,
                expires_at: new Date(row.expires_at),
                created_at: new Date(row.created_at),
                is_active: row.is_active === 1
            };
        } finally {
            connection.release();
        }
    }

    /**
     * Проверяет валидность сессии по refresh token
     */
    public async validateRefreshToken(refresh_token: string): Promise<Session | null> {
        const connection = await this.pool.getConnection();
        
        try {
            const [rows] = await connection.execute<RowDataPacket[]>(`
                SELECT * FROM sessions 
                WHERE refresh_token = ? 
                AND is_active = 1 
                AND expires_at > NOW()
            `, [refresh_token]);

            if (rows.length === 0) {
                return null;
            }

            const row = rows[0];
            
            return {
                id: row.id,
                session_uid: row.session_uid,
                account_id: row.account_id,
                token: row.token,
                refresh_token: row.refresh_token,
                token_type: row.token_type,
                expires_at: new Date(row.expires_at),
                created_at: new Date(row.created_at),
                is_active: row.is_active === 1
            };
        } finally {
            connection.release();
        }
    }

    /**
     * Отзывает сессию (логаут)
     */
    public async revokeSession(token: string, reason = 'manual'): Promise<boolean> {
        const connection = await this.pool.getConnection();
        
        try {
            const [result] = await connection.execute<ResultSetHeader>(`
                UPDATE sessions 
                SET is_active = 0, 
                    logout_reason = ?, 
                    logout_at = NOW(),
                    updated_at = NOW()
                WHERE token = ?
            `, [reason, token]);

            return result.affectedRows > 0;
        } catch (err) {
            console.error('Error revoking session:', err);
            return false;
        } finally {
            connection.release();
        }
    }

    /**
     * Отзывает все сессии пользователя
     */
    public async revokeAllUserSessions(account_id: number, except_token?: string): Promise<number> {
        const connection = await this.pool.getConnection();
        
        try {
            if (except_token) {
                const [result] = await connection.execute<ResultSetHeader>(`
                    UPDATE sessions 
                    SET is_active = 0, 
                        logout_reason = 'revoked_all_except_current', 
                        logout_at = NOW(),
                        updated_at = NOW()
                    WHERE account_id = ? 
                    AND token != ?
                    AND is_active = 1
                `, [account_id, except_token]);
                
                return result.affectedRows;
            } else {
                const [result] = await connection.execute<ResultSetHeader>(`
                    UPDATE sessions 
                    SET is_active = 0, 
                        logout_reason = 'revoked_all', 
                        logout_at = NOW(),
                        updated_at = NOW()
                    WHERE account_id = ? 
                    AND is_active = 1
                `, [account_id]);
                
                return result.affectedRows;
            }
        } catch (err) {
            console.error('Error revoking all user sessions:', err);
            return 0;
        } finally {
            connection.release();
        }
    }

    /**
     * Обновляет сессию (получает новый access token)
     */
    public async refreshSession(refresh_token: string): Promise<Session | null> {
        const connection = await this.pool.getConnection();
        
        try {
            await connection.beginTransaction();

            // Проверяем валидность refresh token
            const session = await this.validateRefreshToken(refresh_token);
            if (!session) {
                await connection.rollback();
                return null;
            }

            // Генерируем новый access token
            const new_token = crypto.randomBytes(32).toString('hex');
            const new_expires_at = new Date();
            new_expires_at.setHours(new_expires_at.getHours() + this.sessionLifetimeHours);

            // Обновляем сессию
            const [result] = await connection.execute<ResultSetHeader>(`
                UPDATE sessions 
                SET token = ?, 
                    expires_at = ?,
                    updated_at = NOW()
                WHERE id = ? 
                AND refresh_token = ?
                AND is_active = 1
            `, [new_token, new_expires_at, session.id, refresh_token]);

            if (result.affectedRows === 0) {
                await connection.rollback();
                return null;
            }

            await connection.commit();

            // Возвращаем обновленную сессию
            return {
                ...session,
                token: new_token,
                expires_at: new_expires_at
            };
        } catch (err) {
            await connection.rollback();
            console.error('Error refreshing session:', err);
            return null;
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

            const row = rows[0];
            
            return {
                id: row.id,
                session_uid: row.session_uid,
                account_id: row.account_id,
                token: row.token,
                refresh_token: row.refresh_token,
                token_type: row.token_type,
                expires_at: new Date(row.expires_at),
                created_at: new Date(row.created_at),
                is_active: row.is_active === 1
            };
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

            return rows.map(row => ({
                id: row.id,
                session_uid: row.session_uid,
                account_id: row.account_id,
                token: row.token,
                refresh_token: row.refresh_token,
                token_type: row.token_type,
                expires_at: new Date(row.expires_at),
                created_at: new Date(row.created_at),
                is_active: row.is_active === 1
            }));
        } finally {
            connection.release();
        }
    }

    /**
     * Получает все сессии
     */
    public async getAll(): Promise<Session[]> {
        const connection = await this.pool.getConnection();
        
        try {
            const [rows] = await connection.execute<RowDataPacket[]>(
                'SELECT * FROM sessions ORDER BY created_at DESC'
            );

            return rows.map(row => ({
                id: row.id,
                session_uid: row.session_uid,
                account_id: row.account_id,
                token: row.token,
                refresh_token: row.refresh_token,
                token_type: row.token_type,
                expires_at: new Date(row.expires_at),
                created_at: new Date(row.created_at),
                is_active: row.is_active === 1
            }));
        } finally {
            connection.release();
        }
    }

    /**
     * Очищает истекшие сессии
     */
    public async cleanupExpiredSessions(): Promise<number> {
        const connection = await this.pool.getConnection();
        
        try {
            const [result] = await connection.execute<ResultSetHeader>(`
                UPDATE sessions 
                SET is_active = 0, 
                    logout_reason = 'expired', 
                    logout_at = NOW(),
                    updated_at = NOW()
                WHERE expires_at <= NOW() 
                AND is_active = 1
            `);

            return result.affectedRows;
        } catch (err) {
            console.error('Error cleaning up expired sessions:', err);
            return 0;
        } finally {
            connection.release();
        }
    }

    /**
     * Получает статистику по сессиям
     */
    public async getSessionStats(): Promise<{
        total_sessions: number;
        active_sessions: number;
        expired_sessions: number;
    }> {
        const connection = await this.pool.getConnection();
        
        try {
            const [rows] = await connection.execute<RowDataPacket[]>(`
                SELECT 
                    COUNT(*) as total_sessions,
                    SUM(CASE WHEN is_active = 1 AND expires_at > NOW() THEN 1 ELSE 0 END) as active_sessions,
                    SUM(CASE WHEN expires_at <= NOW() THEN 1 ELSE 0 END) as expired_sessions
                FROM sessions
            `);

            return {
                total_sessions: rows[0]?.total_sessions || 0,
                active_sessions: rows[0]?.active_sessions || 0,
                expired_sessions: rows[0]?.expired_sessions || 0
            };
        } finally {
            connection.release();
        }
    }

    /**
     * Обновляет время жизни сессии
     */
    public async extendSession(token: string, additionalHours: number = 24): Promise<boolean> {
        const connection = await this.pool.getConnection();
        
        try {
            const [result] = await connection.execute<ResultSetHeader>(`
                UPDATE sessions 
                SET expires_at = DATE_ADD(expires_at, INTERVAL ? HOUR),
                    updated_at = NOW()
                WHERE token = ? 
                AND is_active = 1
            `, [additionalHours, token]);

            return result.affectedRows > 0;
        } catch (err) {
            console.error('Error extending session:', err);
            return false;
        } finally {
            connection.release();
        }
    }
}