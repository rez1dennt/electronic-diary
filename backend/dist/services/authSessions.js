"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.AuthSessionService = void 0;
// authSessions.ts
const crypto_1 = __importDefault(require("crypto"));
class AuthSessionService {
    constructor(pool, sessionLifetimeHours = 24) {
        this.pool = pool;
        this.sessionLifetimeHours = sessionLifetimeHours;
    }
    mapSessionRow(row) {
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
    async createSession(user_id) {
        const connection = await this.pool.getConnection();
        try {
            const session_uid = crypto_1.default.randomUUID();
            const token = crypto_1.default.randomBytes(32).toString('hex');
            // Вычисляем время истечения
            const expires_at = new Date();
            expires_at.setHours(expires_at.getHours() + this.sessionLifetimeHours);
            const created_at = new Date();
            const [result] = await connection.execute(`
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
        }
        catch (err) {
            console.error('Error creating session:', err);
            return null;
        }
        finally {
            connection.release();
        }
    }
    /**
     * Проверяет валидность сессии по токену
     */
    async validateSession(token) {
        const connection = await this.pool.getConnection();
        try {
            const [rows] = await connection.execute(`
                SELECT * FROM sessions 
                WHERE token = ? 
                AND is_active = 1 
                AND expires_at > NOW()
            `, [token]);
            if (rows.length === 0) {
                return null;
            }
            return this.mapSessionRow(rows[0]);
        }
        finally {
            connection.release();
        }
    }
    /**
     * Получает сессию по ID
     */
    async getSessionById(session_id) {
        const connection = await this.pool.getConnection();
        try {
            const [rows] = await connection.execute('SELECT * FROM sessions WHERE id = ?', [session_id]);
            if (rows.length === 0) {
                return null;
            }
            return this.mapSessionRow(rows[0]);
        }
        finally {
            connection.release();
        }
    }
    /**
     * Получает все активные сессии пользователя
     */
    async getUserSessions(account_id) {
        const connection = await this.pool.getConnection();
        try {
            const [rows] = await connection.execute(`
                SELECT * FROM sessions 
                WHERE account_id = ? 
                AND is_active = 1
                ORDER BY created_at DESC
            `, [account_id]);
            return rows.map((row) => this.mapSessionRow(row));
        }
        finally {
            connection.release();
        }
    }
    /**
     * Отзывает активную сессию по токену
     */
    async revokeSession(token) {
        const connection = await this.pool.getConnection();
        try {
            const [result] = await connection.execute(`
                UPDATE sessions
                SET is_active = 0
                WHERE token = ? AND is_active = 1
            `, [token]);
            return result.affectedRows > 0;
        }
        catch (err) {
            console.error('Error revoking session:', err);
            return false;
        }
        finally {
            connection.release();
        }
    }
}
exports.AuthSessionService = AuthSessionService;
