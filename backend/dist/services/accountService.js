"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.AccountService = void 0;
class AccountService {
    constructor(pool) {
        this.pool = pool;
    }
    /**
     * Создает или обновляет аккаунт
     */
    async createAccount(id, username, public_key, private_key, hash, salt, iv) {
        const connection = await this.pool.getConnection();
        try {
            const [result] = await connection.execute(`
                UPDATE accounts
                SET account_uid = ?, 
                    hash = ?, 
                    public_key = ?, 
                    private_key = ?, 
                    iv = ?, 
                    salt = ?, 
                    is_completed = 1,
                    updated_at = NOW()
                WHERE id = ?
            `, [username, hash, public_key, private_key, iv, salt, id]);
            if (result.affectedRows === 0) {
                return null;
            }
            return await this.findByID(id);
        }
        catch (err) {
            console.error('Error updating account:', err);
            return null;
        }
        finally {
            connection.release();
        }
    }
    /**
     * Находит аккаунт по ID
     */
    async findByID(account_id) {
        const connection = await this.pool.getConnection();
        try {
            const [rows] = await connection.execute('SELECT * FROM accounts WHERE id = ?', [account_id]);
            return rows[0] || null;
        }
        finally {
            connection.release();
        }
    }
    /**
     * Находит аккаунт по UID
     */
    async findByUID(account_uid) {
        const connection = await this.pool.getConnection();
        try {
            const [rows] = await connection.execute('SELECT * FROM accounts WHERE account_uid = ?', [account_uid]);
            return rows[0] || null;
        }
        finally {
            connection.release();
        }
    }
    /**
     * Создает пустой аккаунт
     */
    async createEmptyUser() {
        const connection = await this.pool.getConnection();
        try {
            const uid = `${Date.now()}-${Math.floor(Math.random() * 1000)}`;
            const [result] = await connection.execute(`
                INSERT INTO accounts (account_uid, hash, public_key, private_key, iv, salt, created_at)
                VALUES (?, '', '', '', '', '', NOW())
            `, [uid]);
            const insertId = result.insertId;
            return await this.findByID(insertId);
        }
        catch (err) {
            console.error('Error creating empty user:', err);
            return null;
        }
        finally {
            connection.release();
        }
    }
    /**
     * Проверяет, завершен ли профиль
     */
    async isProfileCompleted(user_id) {
        const connection = await this.pool.getConnection();
        try {
            const [rows] = await connection.execute('SELECT is_completed FROM accounts WHERE id = ?', [user_id]);
            return rows[0]?.is_completed === 1;
        }
        finally {
            connection.release();
        }
    }
    /**
     * Отмечает профиль как завершенный
     */
    async markProfileCompleted(user_id) {
        const connection = await this.pool.getConnection();
        try {
            const [result] = await connection.execute('UPDATE accounts SET is_completed = 1, updated_at = NOW() WHERE id = ?', [user_id]);
            return result.affectedRows > 0;
        }
        catch (err) {
            console.error('Error marking profile as completed:', err);
            return false;
        }
        finally {
            connection.release();
        }
    }
    /**
     * Привязывает платформу к аккаунту
     */
    async bindPlatform(account_id, platform, platform_user_id) {
        const connection = await this.pool.getConnection();
        try {
            const [result] = await connection.execute(`
                INSERT INTO account_providers (account_id, platform_name, platform_user_id)
                VALUES (?, ?, ?)
                ON DUPLICATE KEY UPDATE 
                    platform_user_id = VALUES(platform_user_id),
                    updated_at = NOW()
            `, [account_id, platform, platform_user_id]);
            return result.insertId || null;
        }
        catch (err) {
            console.error('Error binding platform:', err);
            return null;
        }
        finally {
            connection.release();
        }
    }
    /**
 * Получает ID провайдера по платформе и аккаунту
 */
    async getProviderIdByPlatform(platform, account_id) {
        const connection = await this.pool.getConnection();
        try {
            const [rows] = await connection.execute(`
            SELECT id FROM account_providers 
            WHERE platform_name = ? AND account_id = ?
            LIMIT 1
        `, [platform, account_id]);
            return rows[0]?.id || null;
        }
        catch (err) {
            console.error('Error getting provider ID by platform:', err);
            return null;
        }
        finally {
            connection.release();
        }
    }
    // Добавьте этот метод в AccountService
    async isOwnGroupByUID(account_uid, group_uid) {
        const connection = await this.pool.getConnection();
        try {
            const [rows] = await connection.execute(`
            SELECT g.* 
            FROM \`groups\` g
            INNER JOIN group_accounts ga ON g.id = ga.group_id
            INNER JOIN accounts a ON ga.account_id = a.id
            WHERE a.account_uid = ? 
            AND g.group_uid = ?
            AND g.is_active = 1
            LIMIT 1
        `, [account_uid, group_uid]);
            return rows[0] || null;
        }
        catch (err) {
            console.error('Error checking group access:', err);
            return null;
        }
        finally {
            connection.release();
        }
    }
    /**
     * Получает UID групп аккаунта
     */
    async getGroupsUIDs(account_id) {
        const connection = await this.pool.getConnection();
        try {
            const [rows] = await connection.execute(`
                SELECT g.group_uid 
                FROM \`groups\` g
                INNER JOIN group_accounts ga ON g.id = ga.group_id
                WHERE ga.account_id = ? 
                AND g.is_active = 1
                ORDER BY ga.joined_at DESC
            `, [account_id]);
            return rows.map(r => r.group_uid);
        }
        finally {
            connection.release();
        }
    }
    /**
     * Получает аккаунт по ID платформы
     */
    async findByPlatform(platform, platform_user_id) {
        const connection = await this.pool.getConnection();
        try {
            const [rows] = await connection.execute(`
                SELECT a.* 
                FROM accounts a
                INNER JOIN account_providers ap ON a.id = ap.account_id
                WHERE ap.platform_name = ? 
                AND ap.platform_user_id = ?
                LIMIT 1
            `, [platform, platform_user_id]);
            return rows[0] || null;
        }
        finally {
            connection.release();
        }
    }
    /**
     * Обновляет публичный ключ
     */
    async updatePublicKey(account_id, public_key) {
        const connection = await this.pool.getConnection();
        try {
            const [result] = await connection.execute('UPDATE accounts SET public_key = ?, updated_at = NOW() WHERE id = ?', [public_key, account_id]);
            return result.affectedRows > 0;
        }
        catch (err) {
            console.error('Error updating public key:', err);
            return false;
        }
        finally {
            connection.release();
        }
    }
    /**
     * Проверяет, существует ли username
     */
    async isUsernameTaken(username) {
        const connection = await this.pool.getConnection();
        try {
            const [rows] = await connection.execute('SELECT id FROM accounts WHERE account_uid = ?', [username]);
            return rows.length > 0;
        }
        finally {
            connection.release();
        }
    }
    /**
     * Получает все аккаунты (админка)
     */
    async getAll() {
        const connection = await this.pool.getConnection();
        try {
            const [rows] = await connection.execute('SELECT * FROM accounts ORDER BY created_at DESC');
            return rows;
        }
        finally {
            connection.release();
        }
    }
    /**
     * Удаляет аккаунт (мягкое удаление)
     */
    async deactivateAccount(account_id) {
        const connection = await this.pool.getConnection();
        try {
            await connection.beginTransaction();
            // Мягкое удаление аккаунта
            const [accountResult] = await connection.execute('UPDATE accounts SET is_active = 0, updated_at = NOW() WHERE id = ?', [account_id]);
            if (accountResult.affectedRows === 0) {
                await connection.rollback();
                return false;
            }
            await connection.commit();
            return true;
        }
        catch (err) {
            await connection.rollback();
            console.error('Error deactivating account:', err);
            return false;
        }
        finally {
            connection.release();
        }
    }
    /**
     * Получает статистику по аккаунту
     */
    async getAccountStats(account_id) {
        const connection = await this.pool.getConnection();
        try {
            const [rows] = await connection.execute(`
                SELECT 
                    a.created_at,
                    (SELECT COUNT(*) FROM group_accounts WHERE account_id = ?) as groups_count,
                    (SELECT COUNT(*) FROM account_providers WHERE account_id = ?) as platforms_count,
                    (SELECT MAX(created_at) FROM sessions WHERE account_id = ?) as last_login
                FROM accounts a
                WHERE a.id = ?
            `, [account_id, account_id, account_id, account_id]);
            return {
                groups_count: rows[0]?.groups_count || 0,
                platforms_count: rows[0]?.platforms_count || 0,
                created_at: rows[0]?.created_at,
                last_login: rows[0]?.last_login
            };
        }
        finally {
            connection.release();
        }
    }
}
exports.AccountService = AccountService;
