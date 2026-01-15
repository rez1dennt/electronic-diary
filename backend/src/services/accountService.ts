// accountService.ts
import { Pool, RowDataPacket, ResultSetHeader } from 'mysql2/promise';
import { Account, Group } from '../types';

export class AccountService {
    private pool: Pool;

    constructor(pool: Pool) {
        this.pool = pool;
    }

    /**
     * Создает или обновляет аккаунт
     */
    public async createAccount(
        id: number,
        username: string,
        public_key: string,
        private_key: string,
        hash: string,
        salt: string,
        iv: string
    ): Promise<Account | null> {
        const connection = await this.pool.getConnection();
        
        try {
            const [result] = await connection.execute<ResultSetHeader>(`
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
        } catch (err) {
            console.error('Error updating account:', err);
            return null;
        } finally {
            connection.release();
        }
    }

    /**
     * Находит аккаунт по ID
     */
    public async findByID(account_id: number): Promise<Account | null> {
        const connection = await this.pool.getConnection();
        
        try {
            const [rows] = await connection.execute<RowDataPacket[]>(
                'SELECT * FROM accounts WHERE id = ?',
                [account_id]
            );
            
            return (rows[0] as Account) || null;
        } finally {
            connection.release();
        }
    }

    /**
     * Находит аккаунт по UID
     */
    public async findByUID(account_uid: string): Promise<Account | null> {
        const connection = await this.pool.getConnection();
        
        try {
            const [rows] = await connection.execute<RowDataPacket[]>(
                'SELECT * FROM accounts WHERE account_uid = ?',
                [account_uid]
            );
            
            return (rows[0] as Account) || null;
        } finally {
            connection.release();
        }
    }

    /**
     * Создает пустой аккаунт
     */
    public async createEmptyUser(): Promise<Account | null> {
        const connection = await this.pool.getConnection();
        
        try {
            const uid = `${Date.now()}-${Math.floor(Math.random() * 1000)}`;
            
            const [result] = await connection.execute<ResultSetHeader>(`
                INSERT INTO accounts (account_uid, hash, public_key, private_key, iv, salt, created_at)
                VALUES (?, '', '', '', '', '', NOW())
            `, [uid]);

            const insertId = result.insertId;
            return await this.findByID(insertId);
        } catch (err) {
            console.error('Error creating empty user:', err);
            return null;
        } finally {
            connection.release();
        }
    }

    /**
     * Проверяет, завершен ли профиль
     */
    public async isProfileCompleted(user_id: number): Promise<boolean> {
        const connection = await this.pool.getConnection();
        
        try {
            const [rows] = await connection.execute<RowDataPacket[]>(
                'SELECT is_completed FROM accounts WHERE id = ?',
                [user_id]
            );
            
            return rows[0]?.is_completed === 1;
        } finally {
            connection.release();
        }
    }

    /**
     * Отмечает профиль как завершенный
     */
    public async markProfileCompleted(user_id: number): Promise<boolean> {
        const connection = await this.pool.getConnection();
        
        try {
            const [result] = await connection.execute<ResultSetHeader>(
                'UPDATE accounts SET is_completed = 1, updated_at = NOW() WHERE id = ?',
                [user_id]
            );
            
            return result.affectedRows > 0;
        } catch (err) {
            console.error('Error marking profile as completed:', err);
            return false;
        } finally {
            connection.release();
        }
    }

    /**
     * Привязывает платформу к аккаунту
     */
    public async bindPlatform(
        account_id: number, 
        platform: string, 
        platform_user_id: string
    ): Promise<number | null> {
        const connection = await this.pool.getConnection();
        
        try {
            const [result] = await connection.execute<ResultSetHeader>(`
                INSERT INTO account_providers (account_id, platform_name, platform_user_id)
                VALUES (?, ?, ?)
                ON DUPLICATE KEY UPDATE 
                    platform_user_id = VALUES(platform_user_id),
                    updated_at = NOW()
            `, [account_id, platform, platform_user_id]);

            return result.insertId || null;
        } catch (err) {
            console.error('Error binding platform:', err);
            return null;
        } finally {
            connection.release();
        }
    }

    /**
 * Получает ID провайдера по платформе и аккаунту
 */
public async getProviderIdByPlatform(platform: string, account_id: number): Promise<number | null> {
    const connection = await this.pool.getConnection();
    
    try {
        const [rows] = await connection.execute<RowDataPacket[]>(`
            SELECT id FROM account_providers 
            WHERE platform_name = ? AND account_id = ?
            LIMIT 1
        `, [platform, account_id]);
        
        return rows[0]?.id || null;
    } catch (err) {
        console.error('Error getting provider ID by platform:', err);
        return null;
    } finally {
        connection.release();
    }
}

// Добавьте этот метод в AccountService
public async isOwnGroupByUID(account_uid: string, group_uid: string): Promise<Group | null> {
    const connection = await this.pool.getConnection();
    
    try {
        const [rows] = await connection.execute<RowDataPacket[]>(`
            SELECT g.* 
            FROM \`groups\` g
            INNER JOIN group_accounts ga ON g.id = ga.group_id
            INNER JOIN accounts a ON ga.account_id = a.id
            WHERE a.account_uid = ? 
            AND g.group_uid = ?
            AND g.is_active = 1
            LIMIT 1
        `, [account_uid, group_uid]);
        
        return (rows[0] as Group) || null;
    } catch (err) {
        console.error('Error checking group access:', err);
        return null;
    } finally {
        connection.release();
    }
}

    /**
     * Получает UID групп аккаунта
     */
    public async getGroupsUIDs(account_id: number): Promise<string[]> {
        const connection = await this.pool.getConnection();
        
        try {
            const [rows] = await connection.execute<RowDataPacket[]>(`
                SELECT g.group_uid 
                FROM \`groups\` g
                INNER JOIN group_accounts ga ON g.id = ga.group_id
                WHERE ga.account_id = ? 
                AND g.is_active = 1
                ORDER BY ga.joined_at DESC
            `, [account_id]);
            
            return rows.map(r => r.group_uid as string);
        } finally {
            connection.release();
        }
    }

    /**
     * Получает аккаунт по ID платформы
     */
    public async findByPlatform(platform: string, platform_user_id: string): Promise<Account | null> {
        const connection = await this.pool.getConnection();
        
        try {
            const [rows] = await connection.execute<RowDataPacket[]>(`
                SELECT a.* 
                FROM accounts a
                INNER JOIN account_providers ap ON a.id = ap.account_id
                WHERE ap.platform_name = ? 
                AND ap.platform_user_id = ?
                LIMIT 1
            `, [platform, platform_user_id]);
            
            return (rows[0] as Account) || null;
        } finally {
            connection.release();
        }
    }

    /**
     * Обновляет публичный ключ
     */
    public async updatePublicKey(account_id: number, public_key: string): Promise<boolean> {
        const connection = await this.pool.getConnection();
        
        try {
            const [result] = await connection.execute<ResultSetHeader>(
                'UPDATE accounts SET public_key = ?, updated_at = NOW() WHERE id = ?',
                [public_key, account_id]
            );
            
            return result.affectedRows > 0;
        } catch (err) {
            console.error('Error updating public key:', err);
            return false;
        } finally {
            connection.release();
        }
    }

    /**
     * Проверяет, существует ли username
     */
    public async isUsernameTaken(username: string): Promise<boolean> {
        const connection = await this.pool.getConnection();
        
        try {
            const [rows] = await connection.execute<RowDataPacket[]>(
                'SELECT id FROM accounts WHERE account_uid = ?',
                [username]
            );
            
            return rows.length > 0;
        } finally {
            connection.release();
        }
    }

    /**
     * Получает все аккаунты (админка)
     */
    public async getAll(): Promise<Account[]> {
        const connection = await this.pool.getConnection();
        
        try {
            const [rows] = await connection.execute<RowDataPacket[]>(
                'SELECT * FROM accounts ORDER BY created_at DESC'
            );
            
            return rows as Account[];
        } finally {
            connection.release();
        }
    }

    /**
     * Удаляет аккаунт (мягкое удаление)
     */
    public async deactivateAccount(account_id: number): Promise<boolean> {
        const connection = await this.pool.getConnection();
        
        try {
            await connection.beginTransaction();

            // Мягкое удаление аккаунта
            const [accountResult] = await connection.execute<ResultSetHeader>(
                'UPDATE accounts SET is_active = 0, updated_at = NOW() WHERE id = ?',
                [account_id]
            );

            if (accountResult.affectedRows === 0) {
                await connection.rollback();
                return false;
            }

            await connection.commit();
            return true;
            
        } catch (err) {
            await connection.rollback();
            console.error('Error deactivating account:', err);
            return false;
        } finally {
            connection.release();
        }
    }

    /**
     * Получает статистику по аккаунту
     */
    public async getAccountStats(account_id: number): Promise<{
        groups_count: number;
        platforms_count: number;
        created_at: Date;
        last_login: Date | null;
    }> {
        const connection = await this.pool.getConnection();
        
        try {
            const [rows] = await connection.execute<RowDataPacket[]>(`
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
        } finally {
            connection.release();
        }
    }
}