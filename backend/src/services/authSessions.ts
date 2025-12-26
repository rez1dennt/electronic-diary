// authSessionService.ts
import crypto from 'crypto';
import {Database} from 'better-sqlite3';
import { Session } from '../types';

export class AuthSessionService {
    private db: Database;

    constructor(db: Database) {
        this.db = db;
    }

    // Создать новую сессию для пользователя
    public createSession(user_id: number): Session {
        const session_uid = crypto.randomUUID();
        const token = crypto.randomBytes(32).toString('hex');
        const refresh_token = crypto.randomBytes(32).toString('hex');
        const expires_at = new Date(Date.now() + 1000 * 60 * 60 * 24); // 24 часа

        const stmt = this.db.prepare(`
      INSERT INTO sessions (session_uid, account_id, token, refresh_token, token_type, expires_at)
      VALUES (?, ?, ?, ?, 'bearer', ?)
    `);

        const info = stmt.run(session_uid, user_id, token, refresh_token, expires_at.toISOString());

        return {
            id: info.lastInsertRowid as number,
            session_uid: session_uid,
            account_id: user_id,
            token: token,
            refresh_token: refresh_token,
            token_type: 'bearer',
            expires_at: expires_at,
            created_at: new Date(),
            is_active: true
        };
    }

    // Проверить валидность сессии (не истекла ли)
    public validateSession(token: string): Session | null {
        const row = this.db.prepare(`SELECT * FROM sessions WHERE token = ? AND is_active = 1`).get(token) as Session;
        if (!row) return null;

        const expiresAt = new Date(row.expires_at);
        if (expiresAt.getTime() < Date.now()) return null;

        return {
            id: row.id,
            session_uid: row.session_uid,
            account_id: row.account_id,
            token: row.token,
            refresh_token: row.refresh_token,
            token_type: row.token_type,
            expires_at: expiresAt,
            created_at: new Date(row.created_at),
            is_active: true
        };
    }

    // Отозвать сессию (деактивировать)
    public revokeSession(token: string): boolean {
        const stmt = this.db.prepare(`UPDATE sessions SET is_active = 0, logout_reason = 'manual', logout_at = CURRENT_TIMESTAMP WHERE token = ?`);
        const info = stmt.run(token);
        return info.changes > 0;
    }

    getAll(): Session[] {
        const rows = this.db.prepare(`SELECT * FROM sessions`).all() as Session[];
        return rows;
    }
}
