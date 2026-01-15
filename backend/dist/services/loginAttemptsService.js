"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.LoginAttemptService = void 0;
const crypto_1 = __importDefault(require("crypto"));
class LoginAttemptService {
    constructor(pool, attemptLifetimeMinutes = 10) {
        this.pool = pool;
        this.attemptLifetimeMinutes = attemptLifetimeMinutes;
    }
    generateToken(length = 32) {
        return crypto_1.default.randomBytes(length).toString('hex');
    }
    generateCode(length = 6) {
        return Array.from({ length }, () => Math.floor(Math.random() * 10)).join('');
    }
    now() {
        return new Date();
    }
    expiresAt() {
        const date = new Date();
        date.setMinutes(date.getMinutes() + this.attemptLifetimeMinutes);
        return date;
    }
    /**
     * Создаёт попытку входа и возвращает её
     */
    async createAttempt(accountId, platform) {
        const connection = await this.pool.getConnection();
        try {
            const token = this.generateToken();
            const code = this.generateCode();
            const expiresAt = this.expiresAt();
            const createdAt = this.now();
            const [result] = await connection.execute(`
                INSERT INTO login_attempts
                (account_id, token, verification_code, status, provider_name, expires_at, created_at)
                VALUES (?, ?, ?, 'pending', ?, ?, ?)
            `, [accountId, token, code, platform, expiresAt, createdAt]);
            const attemptId = result.insertId;
            return await this.getByID(attemptId);
        }
        catch (error) {
            console.error('Error creating login attempt:', error);
            return null;
        }
        finally {
            connection.release();
        }
    }
    /**
     * Проверяет корректность token + code
     */
    async validateAttempt(token, code) {
        const connection = await this.pool.getConnection();
        try {
            const [rows] = await connection.execute(`
                SELECT * FROM login_attempts
                WHERE token = ? 
                AND verification_code = ? 
                AND status = 'pending' 
                AND expires_at > ?
            `, [token, code, this.now()]);
            return rows.length > 0;
        }
        finally {
            connection.release();
        }
    }
    /**
     * Проверяет подтверждение токена и возвращает сессию
     */
    async checkConfirmToken(token) {
        const connection = await this.pool.getConnection();
        try {
            // Получаем попытку входа
            const [attemptRows] = await connection.execute('SELECT * FROM login_attempts WHERE token = ?', [token]);
            if (attemptRows.length === 0) {
                return { confirmed: false, message: 'Attempt not found' };
            }
            const attempt = attemptRows[0];
            if (attempt.status !== 'confirmed') {
                return { confirmed: false, message: 'Attempt not confirmed yet' };
            }
            // Получаем сессию
            const [sessionRows] = await connection.execute('SELECT token FROM sessions WHERE id = ?', [attempt.session_id]);
            if (sessionRows.length === 0) {
                return { confirmed: false, message: 'Session not found' };
            }
            const session = sessionRows[0];
            return {
                confirmed: true,
                token: session.token
            };
        }
        finally {
            connection.release();
        }
    }
    /**
     * Проверяет, активна ли попытка входа
     */
    async hasAttempt(token) {
        const connection = await this.pool.getConnection();
        try {
            const [rows] = await connection.execute(`
                SELECT * FROM login_attempts
                WHERE token = ? 
                AND status = 'pending' 
                AND expires_at > ?
            `, [token, this.now()]);
            return rows.length > 0;
        }
        finally {
            connection.release();
        }
    }
    /**
     * Подтверждает попытку входа
     */
    async confirmAttempt(token, providerId) {
        const connection = await this.pool.getConnection();
        try {
            await connection.beginTransaction();
            // Получаем ID активной попытки
            const [attemptRows] = await connection.execute(`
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
            const [updateResult] = await connection.execute(`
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
        }
        catch (error) {
            await connection.rollback();
            console.error('Error confirming attempt:', error);
            return null;
        }
        finally {
            connection.release();
        }
    }
    /**
     * Привязывает сессию к попытке входа
     */
    async bindSession(attemptId, sessionId) {
        const connection = await this.pool.getConnection();
        try {
            await connection.beginTransaction();
            const [result] = await connection.execute(`
                UPDATE login_attempts 
                SET session_id = ?
                WHERE id = ? 
                AND status = 'confirmed'
            `, [sessionId, attemptId]);
            await connection.commit();
            return result.affectedRows > 0;
        }
        catch (error) {
            await connection.rollback();
            console.error('Error binding session:', error);
            return false;
        }
        finally {
            connection.release();
        }
    }
    /**
     * Получает валидную попытку по токену и коду
     */
    async getValidAttempt(token, code) {
        const connection = await this.pool.getConnection();
        try {
            const [rows] = await connection.execute(`
                SELECT id FROM login_attempts 
                WHERE token = ? 
                AND verification_code = ? 
                AND status = 'pending' 
                AND expires_at > ?
            `, [token, code, this.now()]);
            return rows[0] ? { id: rows[0].id } : null;
        }
        finally {
            connection.release();
        }
    }
    /**
     * Удаляет попытку входа
     */
    async revokeAttempt(id) {
        const connection = await this.pool.getConnection();
        try {
            const [result] = await connection.execute('DELETE FROM login_attempts WHERE id = ?', [id]);
            return result.affectedRows > 0;
        }
        catch (error) {
            console.error('Error revoking attempt:', error);
            return false;
        }
        finally {
            connection.release();
        }
    }
    /**
     * Получает провайдера по токену
     */
    async getProvider(token) {
        const connection = await this.pool.getConnection();
        try {
            const [rows] = await connection.execute('SELECT provider_name FROM login_attempts WHERE token = ?', [token]);
            return rows[0]?.provider_name || null;
        }
        finally {
            connection.release();
        }
    }
    /**
     * Получает ID попытки по токену
     */
    async getIDByToken(token) {
        const connection = await this.pool.getConnection();
        try {
            const [rows] = await connection.execute('SELECT id FROM login_attempts WHERE token = ?', [token]);
            return rows[0]?.id || null;
        }
        finally {
            connection.release();
        }
    }
    /**
     * Получает попытку по ID
     */
    async getByID(id) {
        const connection = await this.pool.getConnection();
        try {
            const [rows] = await connection.execute('SELECT * FROM login_attempts WHERE id = ?', [id]);
            return rows[0] || null;
        }
        catch (error) {
            console.error('Error fetching attempt by ID:', error);
            return null;
        }
        finally {
            connection.release();
        }
    }
    /**
     * Получает все попытки входа
     */
    async getAll() {
        const connection = await this.pool.getConnection();
        try {
            const [rows] = await connection.execute('SELECT * FROM login_attempts ORDER BY created_at DESC');
            return rows;
        }
        finally {
            connection.release();
        }
    }
    /**
     * Удаляет просроченные попытки
     */
    async expireAttempts() {
        const connection = await this.pool.getConnection();
        try {
            const [result] = await connection.execute(`
                DELETE FROM login_attempts
                WHERE expires_at <= ?
            `, [this.now()]);
            return result.affectedRows;
        }
        finally {
            connection.release();
        }
    }
    /**
     * Получает последнюю активную попытку для аккаунта
     */
    async getLatestAttemptForAccount(accountId) {
        const connection = await this.pool.getConnection();
        try {
            const [rows] = await connection.execute(`
                SELECT * FROM login_attempts
                WHERE account_id = ?
                AND expires_at > ?
                AND status = 'pending'
                ORDER BY created_at DESC
                LIMIT 1
            `, [accountId, this.now()]);
            return rows[0] || null;
        }
        finally {
            connection.release();
        }
    }
    /**
     * Обновляет код верификации
     */
    async updateVerificationCode(attemptId) {
        const connection = await this.pool.getConnection();
        try {
            await connection.beginTransaction();
            const newCode = this.generateCode();
            const expiresAt = this.expiresAt();
            const [result] = await connection.execute(`
                UPDATE login_attempts
                SET verification_code = ?,
                    expires_at = ?
                WHERE id = ?
                AND status = 'pending'
            `, [newCode, expiresAt, attemptId]);
            await connection.commit();
            return result.affectedRows > 0 ? newCode : null;
        }
        catch (error) {
            await connection.rollback();
            console.error('Error updating verification code:', error);
            return null;
        }
        finally {
            connection.release();
        }
    }
}
exports.LoginAttemptService = LoginAttemptService;
