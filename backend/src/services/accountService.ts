import { Database } from "better-sqlite3";
import { Account } from "../types";

export class AccountService {
    private db: Database;

    constructor(db: Database) {
        this.db = db;
    }

    /** Находит пользователя по платформе (Telegram, VK и т.д.) и platform_user_id */
    findByPlatform(platform: string, platform_user_id: string): Account | null {
        const row = this.db.prepare(`
      SELECT a.* 
      FROM account_providers ap
      JOIN accounts a ON a.id = ap.account_id
      WHERE ap.platform_name = ? AND ap.platform_user_id = ?
    `).get(platform, platform_user_id);

        return (row as Account) || null;
    }

    /** Создает пустого пользователя */
    createEmptyUser(): Account {
        const uid = `${Date.now()}-${Math.floor(Math.random() * 1000)}`;
        const stmt = this.db.prepare(`
      INSERT INTO accounts (account_uid, username, encrypted_account_key, encrypted_validation, salt)
      VALUES (?, ?, '', '', '')
    `);
        const info = stmt.run(uid, uid); // username временно равен uid
        return this.findByID(info.lastInsertRowid as number)!;
    }

    /** Отмечает, что профиль завершен */
    markProfileCompleted(user_id: number): void {
        this.db.prepare(`
      UPDATE accounts
      SET is_completed = 1
      WHERE id = ?
    `).run(user_id);
    }

    /** Привязывает платформу к существующему аккаунту */
    bindPlatform(account_id: number, platform: string, platform_user_id: string): number {
        const result = this.db.prepare(`
            INSERT INTO account_providers (account_id, platform_name, platform_user_id)
            VALUES (?, ?, ?)
            ON CONFLICT(account_id, platform_name) DO UPDATE SET platform_user_id=excluded.platform_user_id
        `).run(account_id, platform, platform_user_id);
        
        return result.lastInsertRowid as number;
    }

    /** Поиск по публичному UID */
    findByUID(account_uid: string): Account | null {
        const row = this.db.prepare(`SELECT * FROM accounts WHERE account_uid = ?`).get(account_uid);
        return (row as Account) || null;
    }

    /** Поиск по username */
    findByUsername(username: string): Account | null {
        const row = this.db.prepare(`SELECT * FROM accounts WHERE username = ?`).get(username);
        return (row as Account) || null;
    }

    /** Получение аккаунта по внутреннему ID */
    findByID(account_id: number): Account | null {
        const row = this.db.prepare(`SELECT * FROM accounts WHERE id = ?`).get(account_id);
        return (row as Account) || null;
    }

    getAll(): Account[] {
        const rows = this.db.prepare(`SELECT * FROM accounts`).all() as Account[];
        return rows;
    }

    getProviderIdByPlatform(platform: string, accountId: number): number | null {
        try {
            const row = this.db.prepare(`
                SELECT id FROM account_providers 
                WHERE platform_name = ? AND account_id = ?
            `).get(platform, accountId) as { id: number } | undefined;
            
            return row?.id || null;
        } catch (error) {
            console.error('Error getting provider ID:', error);
            return null;
        }
    }
}