import { Database } from "better-sqlite3";
import crypto from "crypto";
import { Invite } from "../types";

export class InviteService {
    private db: Database;
    private inviteLifetimeMinutes: number; // ← переименовал для ясности

    constructor(db: Database, inviteLifetimeMinutes = 1440) { // 24 часа по умолчанию
        this.db = db;
        this.inviteLifetimeMinutes = inviteLifetimeMinutes;
    }

    private generateToken(length = 32): string {
        return crypto.randomBytes(length).toString("hex");
    }

    private now(): string {
        return new Date().toISOString();
    }

    private expiresAt(): string {
        const date = new Date();
        date.setMinutes(date.getMinutes() + this.inviteLifetimeMinutes);
        return date.toISOString();
    }

    // Основные ошибки были здесь:
    createInvite(group_id: number | null, max_uses: number = 1, codeHash: string, salt: string): Invite | null {
        const token = this.generateToken();
        const expiresAt = this.expiresAt();

        const stmt = this.db.prepare(`
            INSERT INTO invites
            (group_id, token, expires_at, max_uses, salt, code)
            VALUES (?, ?, ?, ?, ?, ?)  -- ← было лишняя запятая: ?, ?, ?, ?,)
        `);

        try {
            const info = stmt.run(group_id, token, expiresAt, max_uses, salt, codeHash);

            if (info.lastInsertRowid) {
                return this.getByID(Number(info.lastInsertRowid)); // ← явное преобразование
            }
            return null;
        } catch (error) {
            console.error("Error creating invite:", error);
            return null;
        }
    }

    getByToken(token: string): Invite | null {
        const stmt = this.db.prepare(`SELECT * FROM invites WHERE token = ?`);
        const row = stmt.get(token) as Invite | null;
        return row;
    }

    checkCode(id: number, codeHash: string): boolean {
        const stmt = this.db.prepare(`SELECT code FROM invites WHERE id = ?`);
        const row = stmt.get(id) as { code: string } | undefined;

        if (!row) return false;

        // сравниваем присланный hash с хранимым
        return row.code === codeHash;
    }

    // Новый метод для проверки и использования инвайта
    validateInvite(token: string): { success: boolean; inviteId: number | null; message: string } {
        const now = this.now();

        // Проверяем инвайт
        const stmt = this.db.prepare(`
            SELECT * FROM invites 
            WHERE token = ? 
            AND is_active = 1 
            AND expires_at > ?
            AND current_uses < max_uses
        `);

        const invite = stmt.get(token, now) as Invite | undefined;

        if (!invite) {
            return {
                success: false,
                inviteId: null,
                message: "Инвайт не найден, истек или достиг лимита"
            };
        }

        return {
            success: true,
            inviteId: invite.id,
            message: "Валидный инвайт"
        };
    }

    useInvite(id: number): boolean {
        // Увеличиваем счетчик использований
        const updateStmt = this.db.prepare(`
            UPDATE invites 
            SET current_uses = current_uses + 1,
                is_active = CASE WHEN current_uses + 1 >= max_uses THEN 0 ELSE 1 END
            WHERE id = ?
        `);

        updateStmt.run(id);

        return true;
    }

    getIDByToken(token: string): number | null {
        const stmt = this.db.prepare(`SELECT id FROM invites WHERE token = ?`);
        const row = stmt.get(token) as { id: number } | undefined;
        return row?.id || null;
    }

    getByID(id: number): Invite | null {
        try {
            const stmt = this.db.prepare(`SELECT * FROM invites WHERE id = ?`);
            const row = stmt.get(id) as Invite | undefined;
            return row || null;
        } catch (error) {
            console.error("Error fetching invite by ID:", error);
            return null;
        }
    }

    // Удалил метод validate - он не нужен, так как у нас есть useInvite

    getAll(): Invite[] {
        const rows = this.db.prepare(`SELECT * FROM invites`).all() as Invite[];
        return rows;
    }

    // Новые полезные методы:
    getInvitesByGroup(groupId: number): Invite[] {
        const stmt = this.db.prepare(`
            SELECT * FROM invites 
            WHERE group_id = ? 
            ORDER BY created_at DESC
        `);
        return stmt.all(groupId) as Invite[];
    }

    deactivateInvite(id: number): boolean {
        try {
            const stmt = this.db.prepare(`UPDATE invites SET is_active = 0 WHERE id = ?`);
            const info = stmt.run(id);
            return info.changes > 0;
        } catch (error) {
            console.error("Error deactivating invite:", error);
            return false;
        }
    }

    cleanupExpired(): number {
        const now = this.now();
        const stmt = this.db.prepare(`
            UPDATE invites 
            SET is_active = 0 
            WHERE expires_at <= ? AND is_active = 1
        `);
        const info = stmt.run(now);
        return info.changes;
    }
}