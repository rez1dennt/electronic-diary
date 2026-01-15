"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.InviteService = void 0;
const crypto_1 = __importDefault(require("crypto"));
class InviteService {
    constructor(pool, inviteLifetimeMinutes = 1440) {
        this.pool = pool;
        this.inviteLifetimeMinutes = inviteLifetimeMinutes;
    }
    generateToken(length = 32) {
        return crypto_1.default.randomBytes(length).toString('hex');
    }
    now() {
        return new Date();
    }
    expiresAt() {
        const date = new Date();
        date.setMinutes(date.getMinutes() + this.inviteLifetimeMinutes);
        return date;
    }
    /**
     * Создает новый инвайт
     */
    async createInvite(group_id, max_uses = 1, codeHash, salt) {
        const token = this.generateToken();
        const expiresAt = this.expiresAt();
        const createdAt = this.now();
        const connection = await this.pool.getConnection();
        try {
            const [result] = await connection.execute(`
                INSERT INTO invites
                (group_id, token, expires_at, max_uses, salt, code, created_at, is_active, current_uses)
                VALUES (?, ?, ?, ?, ?, ?, ?, 1, 0)
            `, [group_id, token, expiresAt, max_uses, salt, codeHash, createdAt]);
            const inviteId = result.insertId;
            return await this.getByID(inviteId);
        }
        catch (error) {
            console.error('Error creating invite:', error);
            return null;
        }
        finally {
            connection.release();
        }
    }
    /**
     * Получает инвайт по токену
     */
    async getByToken(token) {
        const connection = await this.pool.getConnection();
        try {
            const [rows] = await connection.execute('SELECT * FROM invites WHERE token = ?', [token]);
            return rows[0] || null;
        }
        finally {
            connection.release();
        }
    }
    /**
     * Проверяет код инвайта
     */
    async checkCode(id, codeHash) {
        const connection = await this.pool.getConnection();
        try {
            const [rows] = await connection.execute('SELECT code FROM invites WHERE id = ?', [id]);
            if (!rows[0])
                return false;
            return rows[0].code === codeHash;
        }
        finally {
            connection.release();
        }
    }
    /**
     * Валидирует инвайт (проверяет, можно ли его использовать)
     */
    async validateInvite(token) {
        const connection = await this.pool.getConnection();
        const now = this.now();
        try {
            const [rows] = await connection.execute(`
                SELECT * FROM invites 
                WHERE token = ? 
                AND is_active = 1 
                AND expires_at > ?
                AND current_uses < max_uses
            `, [token, now]);
            if (rows.length === 0) {
                return {
                    success: false,
                    inviteId: null,
                    message: 'Инвайт не найден, истек или достиг лимита'
                };
            }
            const invite = rows[0];
            return {
                success: true,
                inviteId: invite.id,
                message: 'Валидный инвайт',
                invite
            };
        }
        finally {
            connection.release();
        }
    }
    /**
     * Использует инвайт (увеличивает счетчик)
     */
    async useInvite(id) {
        const connection = await this.pool.getConnection();
        try {
            await connection.beginTransaction();
            // Сначала получаем текущие значения
            const [rows] = await connection.execute('SELECT current_uses, max_uses FROM invites WHERE id = ?', [id]);
            if (rows.length === 0) {
                throw new Error('Инвайт не найден');
            }
            const currentUses = rows[0].current_uses;
            const maxUses = rows[0].max_uses;
            if (currentUses >= maxUses) {
                throw new Error('Инвайт уже достиг максимального количества использований');
            }
            // Обновляем счетчик
            const [updateResult] = await connection.execute(`
                UPDATE invites 
                SET current_uses = current_uses + 1,
                    is_active = CASE WHEN current_uses + 1 >= max_uses THEN 0 ELSE 1 END,
                    updated_at = NOW()
                WHERE id = ?
            `, [id]);
            await connection.commit();
            return updateResult.affectedRows > 0;
        }
        catch (error) {
            await connection.rollback();
            console.error('Error using invite:', error);
            return false;
        }
        finally {
            connection.release();
        }
    }
    /**
     * Получает ID инвайта по токену
     */
    async getIDByToken(token) {
        const connection = await this.pool.getConnection();
        try {
            const [rows] = await connection.execute('SELECT id FROM invites WHERE token = ?', [token]);
            return rows[0]?.id || null;
        }
        finally {
            connection.release();
        }
    }
    /**
     * Получает инвайт по ID
     */
    async getByID(id) {
        const connection = await this.pool.getConnection();
        try {
            const [rows] = await connection.execute('SELECT * FROM invites WHERE id = ?', [id]);
            return rows[0] || null;
        }
        catch (error) {
            console.error('Error fetching invite by ID:', error);
            return null;
        }
        finally {
            connection.release();
        }
    }
    /**
     * Получает все инвайты
     */
    async getAll() {
        const connection = await this.pool.getConnection();
        try {
            const [rows] = await connection.execute('SELECT * FROM invites ORDER BY created_at DESC');
            return rows;
        }
        finally {
            connection.release();
        }
    }
    /**
     * Получает инвайты по группе
     */
    async getInvitesByGroup(groupId) {
        const connection = await this.pool.getConnection();
        try {
            const [rows] = await connection.execute(`
                SELECT * FROM invites 
                WHERE group_id = ? 
                ORDER BY created_at DESC
            `, [groupId]);
            return rows;
        }
        finally {
            connection.release();
        }
    }
    /**
     * Деактивирует инвайт
     */
    async deactivateInvite(id) {
        const connection = await this.pool.getConnection();
        try {
            const [result] = await connection.execute(`
                UPDATE invites SET is_active = 0, updated_at = NOW() WHERE id = ?
            `, [id]);
            return result.affectedRows > 0;
        }
        catch (error) {
            console.error('Error deactivating invite:', error);
            return false;
        }
        finally {
            connection.release();
        }
    }
    /**
     * Очищает просроченные инвайты
     */
    async cleanupExpired() {
        const connection = await this.pool.getConnection();
        const now = this.now();
        try {
            const [result] = await connection.execute(`
                UPDATE invites 
                SET is_active = 0, updated_at = NOW()
                WHERE expires_at <= ? AND is_active = 1
            `, [now]);
            return result.affectedRows;
        }
        finally {
            connection.release();
        }
    }
    /**
     * Обновляет инвайт
     */
    async updateInvite(id, updates) {
        const connection = await this.pool.getConnection();
        try {
            const setClauses = [];
            const values = [];
            if (updates.max_uses !== undefined) {
                setClauses.push('max_uses = ?');
                values.push(updates.max_uses);
            }
            if (updates.expires_at !== undefined) {
                setClauses.push('expires_at = ?');
                values.push(updates.expires_at);
            }
            if (updates.is_active !== undefined) {
                setClauses.push('is_active = ?');
                values.push(updates.is_active);
            }
            if (setClauses.length === 0) {
                return false;
            }
            setClauses.push('updated_at = NOW()');
            values.push(id);
            const query = `
                UPDATE invites 
                SET ${setClauses.join(', ')}
                WHERE id = ?
            `;
            const [result] = await connection.execute(query, values);
            return result.affectedRows > 0;
        }
        catch (error) {
            console.error('Error updating invite:', error);
            return false;
        }
        finally {
            connection.release();
        }
    }
}
exports.InviteService = InviteService;
