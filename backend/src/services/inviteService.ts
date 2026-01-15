// inviteService.ts
import { Pool, RowDataPacket, ResultSetHeader } from 'mysql2/promise';
import crypto from 'crypto';
import { Invite } from '../types';

export class InviteService {
    private pool: Pool;
    private inviteLifetimeMinutes: number;

    constructor(pool: Pool, inviteLifetimeMinutes = 1440) {
        this.pool = pool;
        this.inviteLifetimeMinutes = inviteLifetimeMinutes;
    }

    private generateToken(length = 32): string {
        return crypto.randomBytes(length).toString('hex');
    }

    private now(): Date {
        return new Date();
    }

    private expiresAt(): Date {
        const date = new Date();
        date.setMinutes(date.getMinutes() + this.inviteLifetimeMinutes);
        return date;
    }

    /**
     * Создает новый инвайт
     */
    public async createInvite(
        group_id: number | null,
        max_uses: number = 1,
        codeHash: string,
        salt: string
    ): Promise<Invite | null> {
        const token = this.generateToken();
        const expiresAt = this.expiresAt();
        const createdAt = this.now();

        const connection = await this.pool.getConnection();
        
        try {
            const [result] = await connection.execute<ResultSetHeader>(`
                INSERT INTO invites
                (group_id, token, expires_at, max_uses, salt, code, created_at, is_active, current_uses)
                VALUES (?, ?, ?, ?, ?, ?, ?, 1, 0)
            `, [group_id, token, expiresAt, max_uses, salt, codeHash, createdAt]);

            const inviteId = result.insertId;
            return await this.getByID(inviteId);
            
        } catch (error) {
            console.error('Error creating invite:', error);
            return null;
        } finally {
            connection.release();
        }
    }

    /**
     * Получает инвайт по токену
     */
    public async getByToken(token: string): Promise<Invite | null> {
        const connection = await this.pool.getConnection();
        
        try {
            const [rows] = await connection.execute<RowDataPacket[]>(
                'SELECT * FROM invites WHERE token = ?',
                [token]
            );
            
            return (rows[0] as Invite) || null;
        } finally {
            connection.release();
        }
    }

    /**
     * Проверяет код инвайта
     */
    public async checkCode(id: number, codeHash: string): Promise<boolean> {
        const connection = await this.pool.getConnection();
        
        try {
            const [rows] = await connection.execute<RowDataPacket[]>(
                'SELECT code FROM invites WHERE id = ?',
                [id]
            );
            
            if (!rows[0]) return false;
            return rows[0].code === codeHash;
        } finally {
            connection.release();
        }
    }

    /**
     * Валидирует инвайт (проверяет, можно ли его использовать)
     */
    public async validateInvite(token: string): Promise<{
        success: boolean;
        inviteId: number | null;
        message: string;
        invite?: Invite;
    }> {
        const connection = await this.pool.getConnection();
        const now = this.now();

        try {
            const [rows] = await connection.execute<RowDataPacket[]>(`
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

            const invite = rows[0] as Invite;
            
            return {
                success: true,
                inviteId: invite.id,
                message: 'Валидный инвайт',
                invite
            };
        } finally {
            connection.release();
        }
    }

    /**
     * Использует инвайт (увеличивает счетчик)
     */
    public async useInvite(id: number): Promise<boolean> {
        const connection = await this.pool.getConnection();
        
        try {
            await connection.beginTransaction();

            // Сначала получаем текущие значения
            const [rows] = await connection.execute<RowDataPacket[]>(
                'SELECT current_uses, max_uses FROM invites WHERE id = ?',
                [id]
            );

            if (rows.length === 0) {
                throw new Error('Инвайт не найден');
            }

            const currentUses = rows[0].current_uses;
            const maxUses = rows[0].max_uses;

            if (currentUses >= maxUses) {
                throw new Error('Инвайт уже достиг максимального количества использований');
            }

            // Обновляем счетчик
            const [updateResult] = await connection.execute<ResultSetHeader>(`
                UPDATE invites 
                SET current_uses = current_uses + 1,
                    is_active = CASE WHEN current_uses + 1 >= max_uses THEN 0 ELSE 1 END,
                    updated_at = NOW()
                WHERE id = ?
            `, [id]);

            await connection.commit();
            return updateResult.affectedRows > 0;
            
        } catch (error) {
            await connection.rollback();
            console.error('Error using invite:', error);
            return false;
        } finally {
            connection.release();
        }
    }

    /**
     * Получает ID инвайта по токену
     */
    public async getIDByToken(token: string): Promise<number | null> {
        const connection = await this.pool.getConnection();
        
        try {
            const [rows] = await connection.execute<RowDataPacket[]>(
                'SELECT id FROM invites WHERE token = ?',
                [token]
            );
            
            return rows[0]?.id || null;
        } finally {
            connection.release();
        }
    }

    /**
     * Получает инвайт по ID
     */
    public async getByID(id: number): Promise<Invite | null> {
        const connection = await this.pool.getConnection();
        
        try {
            const [rows] = await connection.execute<RowDataPacket[]>(
                'SELECT * FROM invites WHERE id = ?',
                [id]
            );
            
            return (rows[0] as Invite) || null;
        } catch (error) {
            console.error('Error fetching invite by ID:', error);
            return null;
        } finally {
            connection.release();
        }
    }

    /**
     * Получает все инвайты
     */
    public async getAll(): Promise<Invite[]> {
        const connection = await this.pool.getConnection();
        
        try {
            const [rows] = await connection.execute<RowDataPacket[]>(
                'SELECT * FROM invites ORDER BY created_at DESC'
            );
            
            return rows as Invite[];
        } finally {
            connection.release();
        }
    }

    /**
     * Получает инвайты по группе
     */
    public async getInvitesByGroup(groupId: number): Promise<Invite[]> {
        const connection = await this.pool.getConnection();
        
        try {
            const [rows] = await connection.execute<RowDataPacket[]>(`
                SELECT * FROM invites 
                WHERE group_id = ? 
                ORDER BY created_at DESC
            `, [groupId]);
            
            return rows as Invite[];
        } finally {
            connection.release();
        }
    }

    /**
     * Деактивирует инвайт
     */
    public async deactivateInvite(id: number): Promise<boolean> {
        const connection = await this.pool.getConnection();
        
        try {
            const [result] = await connection.execute<ResultSetHeader>(`
                UPDATE invites SET is_active = 0, updated_at = NOW() WHERE id = ?
            `, [id]);
            
            return result.affectedRows > 0;
        } catch (error) {
            console.error('Error deactivating invite:', error);
            return false;
        } finally {
            connection.release();
        }
    }

    /**
     * Очищает просроченные инвайты
     */
    public async cleanupExpired(): Promise<number> {
        const connection = await this.pool.getConnection();
        const now = this.now();
        
        try {
            const [result] = await connection.execute<ResultSetHeader>(`
                UPDATE invites 
                SET is_active = 0, updated_at = NOW()
                WHERE expires_at <= ? AND is_active = 1
            `, [now]);
            
            return result.affectedRows;
        } finally {
            connection.release();
        }
    }

    /**
     * Обновляет инвайт
     */
    public async updateInvite(
        id: number,
        updates: Partial<{
            max_uses: number;
            expires_at: Date;
            is_active: boolean;
        }>
    ): Promise<boolean> {
        const connection = await this.pool.getConnection();
        
        try {
            const setClauses: string[] = [];
            const values: any[] = [];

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

            const [result] = await connection.execute<ResultSetHeader>(query, values);
            return result.affectedRows > 0;
            
        } catch (error) {
            console.error('Error updating invite:', error);
            return false;
        } finally {
            connection.release();
        }
    }
}