import { Database } from "better-sqlite3";
import { Account, Group } from "../types";
import { GroupServiceInstance } from ".";

export class AccountService {
    private db: Database;

    constructor(db: Database) {
        this.db = db;
    }

    createAccount(
        id: number,
        username: string,
        public_Key: string,
        private_key: string,
        hash: string,
        salt: string,
        iv: string
    ): Account | null {
        try {
            const stmt = this.db.prepare(`
                UPDATE accounts 
                SET account_uid = ?, 
                    hash = ?, 
                    public_key = ?,
                    private_key = ?,
                    iv = ?,
                    salt = ?,
                    is_completed = 1,
                    updated_at = CURRENT_TIMESTAMP
                WHERE id = ?
            `);
            
            const info = stmt.run(
                username,
                hash,
                public_Key,
                private_key,
                iv,
                salt,
                id
            );
            
            if (info.changes === 0) {
                console.warn(`Account with id ${id} not found`);
                return null;
            }
            
            // Получаем обновленную запись
            return this.findByID(id);
            
        } catch (error) {
            console.error('Error updating account:', error);
            return null;
        }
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
            INSERT INTO accounts (account_uid, hash, public_key, private_key, iv, salt)
            VALUES (?, '', '', '', '', '')
        `);
        const info = stmt.run(uid);
        return this.findByID(info.lastInsertRowid as number)!;
    }

    /** Отмечает, что профиль завершен */
    markProfileCompleted(user_id: number): boolean {
        try {
            const stmt = this.db.prepare(`
                UPDATE accounts 
                SET is_completed = 1, 
                    updated_at = CURRENT_TIMESTAMP 
                WHERE id = ?
            `);

            const result = stmt.run(user_id);

            if (result.changes === 0) {
                console.warn(`Account with id ${user_id} not found for completion`);
                return false;
            }

            console.log(`Account ${user_id} marked as completed`);
            return true;
        } catch (error) {
            console.error('Error marking profile as completed:', error);
            return false;
        }
    }

    /** Проверяет, завершен ли профиль */
    isProfileCompleted(user_id: number): boolean {
        try {
            const row = this.db.prepare(`
                SELECT is_completed 
                FROM accounts 
                WHERE id = ?
            `).get(user_id) as { is_completed: number } | undefined;

            return row ? Boolean(row.is_completed) : false;
        } catch (error) {
            console.error('Error checking profile completion:', error);
            return false;
        }
    }

    /** Сбрасывает статус завершения профиля */
    resetProfileCompletion(user_id: number): boolean {
        try {
            const stmt = this.db.prepare(`
                UPDATE accounts 
                SET is_completed = 0, 
                    updated_at = CURRENT_TIMESTAMP 
                WHERE id = ?
            `);

            const result = stmt.run(user_id);
            return result.changes > 0;
        } catch (error) {
            console.error('Error resetting profile completion:', error);
            return false;
        }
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

    getGroupsIDs(account_id: number): number[] {
        try {
            const rows = this.db.prepare(`
                SELECT group_id 
                FROM group_accounts 
                WHERE account_id = ?
            `).all(account_id) as { group_id: number }[];

            return rows.map(row => row.group_id);
        } catch (error) {
            console.error('Error getting group IDs:', error);
            return [];
        }
    }

    public getGroupsUIDs(account_id: number): string[] {
        try {
            const rows = this.db.prepare(`
                SELECT g.group_uid 
                FROM groups g
                INNER JOIN group_accounts ga ON g.id = ga.group_id
                WHERE ga.account_id = ? 
                AND g.is_active = 1
                ORDER BY ga.joined_at DESC
            `).all(account_id) as { group_uid: string }[];

            return rows.map(row => row.group_uid);
        } catch (error) {
            console.error('Error getting group UIDs for account:', error);
            return [];
        }
    }

    isOwnGroupByID(account_id: number, group_id: number): Group | null {
        try {
            // Проверяем, есть ли связка в group_accounts
            const row = this.db.prepare(`
                SELECT ga.group_id
                FROM group_accounts ga
                WHERE ga.account_id = ? AND ga.group_id = ?
            `).get(account_id, group_id);

            if (!row) {
                return null; // Нет доступа к группе
            }

            return GroupServiceInstance.getGroupDataByID(group_id);
            
        } catch (error) {
            console.error('Error checking group ownership:', error);
            return null;
        }
    }

    public getAllAccountGroups(account_uid: string): Array<{
        group_uid: string;
        group_name: string;
        group_type: string;
        joined_at: string;
        is_owner: boolean;
        role: string;
    }> {
        try {
            // Находим account_id
            const account = this.db.prepare(`
                SELECT id FROM accounts WHERE account_uid = ?
            `).get(account_uid) as { id: number } | undefined;

            if (!account) {
                return [];
            }

            const rows = this.db.prepare(`
                SELECT 
                    g.group_uid,
                    g.group_name,
                    g.group_type,
                    ga.joined_at,
                    CASE 
                        WHEN gs.permissions = 1 THEN 1 
                        ELSE 0 
                    END as is_owner,
                    CASE 
                        WHEN gs.is_moderator = 1 THEN 'moderator'
                        ELSE 'student'
                    END as role
                FROM groups g
                INNER JOIN group_accounts ga ON g.id = ga.group_id
                INNER JOIN group_students gs ON g.id = gs.group_id AND gs.account_id = ga.account_id
                WHERE ga.account_id = ? 
                AND g.is_active = 1
                AND gs.is_active = 1
                ORDER BY ga.joined_at DESC
            `).all(account.id) as Array<{
                group_uid: string;
                group_name: string;
                group_type: string;
                joined_at: string;
                is_owner: number;
                role: string;
            }>;

            return rows.map(row => ({
                group_uid: row.group_uid,
                group_name: row.group_name,
                group_type: row.group_type,
                joined_at: row.joined_at,
                is_owner: row.is_owner === 1,
                role: row.role
            }));
        } catch (error) {
            console.error('Error getting account groups:', error);
            return [];
        }
    }

    public isOwnGroupByUID(account_uid: string, group_uid: string): Group | null {
        try {
            // 1. Находим account_id по account_uid
            const account = this.db.prepare(`
                SELECT id FROM accounts WHERE account_uid = ?
            `).get(account_uid) as { id: number } | undefined;

            if (!account) {
                return null;
            }

            // 2. Проверяем связь аккаунта с группой через group_accounts
            const group = this.db.prepare(`
                SELECT g.* 
                FROM groups g
                INNER JOIN group_accounts ga ON g.id = ga.group_id
                WHERE g.group_uid = ? 
                AND ga.account_id = ?
                AND g.is_active = 1
            `).get(group_uid, account.id) as Group | undefined;

            return group || null;
        } catch (error) {
            console.error('Error checking group ownership:', error);
            return null;
        }
    }

    public getGroupsForAccount(account_id: number): Group[] {
        try {
            const rows = this.db.prepare(`
                SELECT g.* 
                FROM groups g
                INNER JOIN group_accounts ga ON g.id = ga.group_id
                WHERE ga.account_id = ? 
                AND g.is_active = 1
                ORDER BY g.created_at DESC
            `).all(account_id) as Group[];

            return rows;
        } catch (error) {
            console.error('Error getting groups for account:', error);
            return [];
        }
    }
}