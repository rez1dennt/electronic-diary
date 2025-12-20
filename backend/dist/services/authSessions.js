"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.AuthSessionService = void 0;
// authSessionService.ts
const crypto_1 = __importDefault(require("crypto"));
class AuthSessionService {
    constructor(db) {
        this.db = db;
    }
    // Создать новую сессию для пользователя
    createSession(user_id) {
        const session_uid = crypto_1.default.randomUUID();
        const token = crypto_1.default.randomBytes(32).toString('hex');
        const refresh_token = crypto_1.default.randomBytes(32).toString('hex');
        const expires_at = new Date(Date.now() + 1000 * 60 * 60 * 24); // 24 часа
        const stmt = this.db.prepare(`
      INSERT INTO sessions (session_uid, account_id, token, refresh_token, token_type, expires_at)
      VALUES (?, ?, ?, ?, 'bearer', ?)
    `);
        const info = stmt.run(session_uid, user_id, token, refresh_token, expires_at.toISOString());
        return {
            id: info.lastInsertRowid,
            session_uid,
            account_id: user_id,
            token,
            refresh_token,
            token_type: 'bearer',
            expires_at,
            created_at: new Date()
        };
    }
    // Проверить валидность сессии (не истекла ли)
    validateSession(token) {
        const row = this.db.prepare(`SELECT * FROM sessions WHERE token = ? AND is_active = 1`).get(token);
        if (!row)
            return null;
        const expiresAt = new Date(row.expires_at);
        // if (expiresAt.getTime() < Date.now()) return null;
        return {
            id: row.id,
            session_uid: row.session_uid,
            account_id: row.account_id,
            token: row.token,
            refresh_token: row.refresh_token,
            token_type: row.token_type,
            expires_at: expiresAt,
            created_at: new Date(row.created_at)
        };
    }
    // Отозвать сессию (деактивировать)
    revokeSession(token) {
        const stmt = this.db.prepare(`UPDATE sessions SET is_active = 0, logout_reason = 'manual', logout_at = CURRENT_TIMESTAMP WHERE token = ?`);
        const info = stmt.run(token);
        return info.changes > 0;
    }
    getAll() {
        const rows = this.db.prepare(`SELECT * FROM sessions`).all();
        return rows;
    }
}
exports.AuthSessionService = AuthSessionService;
