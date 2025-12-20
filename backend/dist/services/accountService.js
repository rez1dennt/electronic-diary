"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.AccountService = void 0;
class AccountService {
    constructor(db) {
        this.db = db;
    }
    /** Находит пользователя по платформе (Telegram, VK и т.д.) и platform_user_id */
    findByPlatform(platform, platform_user_id) {
        const row = this.db.prepare(`
      SELECT a.* 
      FROM account_providers ap
      JOIN accounts a ON a.id = ap.account_id
      WHERE ap.platform_name = ? AND ap.platform_user_id = ?
    `).get(platform, platform_user_id);
        return row || null;
    }
    /** Создает пустого пользователя */
    createEmptyUser() {
        const uid = `${Date.now()}-${Math.floor(Math.random() * 1000)}`;
        const stmt = this.db.prepare(`
      INSERT INTO accounts (account_uid, username, encrypted_account_key, encrypted_validation, salt)
      VALUES (?, ?, '', '', '')
    `);
        const info = stmt.run(uid, uid); // username временно равен uid
        return this.findByID(info.lastInsertRowid);
    }
    /** Отмечает, что профиль завершен */
    markProfileCompleted(user_id) {
        this.db.prepare(`
      UPDATE accounts
      SET is_completed = 1
      WHERE id = ?
    `).run(user_id);
    }
    /** Привязывает платформу к существующему аккаунту */
    bindPlatform(account_id, platform, platform_user_id) {
        const result = this.db.prepare(`
            INSERT INTO account_providers (account_id, platform_name, platform_user_id)
            VALUES (?, ?, ?)
            ON CONFLICT(account_id, platform_name) DO UPDATE SET platform_user_id=excluded.platform_user_id
        `).run(account_id, platform, platform_user_id);
        return result.lastInsertRowid;
    }
    /** Поиск по публичному UID */
    findByUID(account_uid) {
        const row = this.db.prepare(`SELECT * FROM accounts WHERE account_uid = ?`).get(account_uid);
        return row || null;
    }
    /** Поиск по username */
    findByUsername(username) {
        const row = this.db.prepare(`SELECT * FROM accounts WHERE username = ?`).get(username);
        return row || null;
    }
    /** Получение аккаунта по внутреннему ID */
    findByID(account_id) {
        const row = this.db.prepare(`SELECT * FROM accounts WHERE id = ?`).get(account_id);
        return row || null;
    }
    getAll() {
        const rows = this.db.prepare(`SELECT * FROM accounts`).all();
        return rows;
    }
    getProviderIdByPlatform(platform, accountId) {
        try {
            const row = this.db.prepare(`
                SELECT id FROM account_providers 
                WHERE platform_name = ? AND account_id = ?
            `).get(platform, accountId);
            return row?.id || null;
        }
        catch (error) {
            console.error('Errr getting provider ID:', error);
            return null;
        }
    }
}
exports.AccountService = AccountService;
