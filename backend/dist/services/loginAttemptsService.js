"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.LoginAttemptService = void 0;
const crypto_1 = __importDefault(require("crypto"));
class LoginAttemptService {
    constructor(db, attemptLifetimeMinutes = 10) {
        this.db = db;
        this.attemptLifetimeMinutes = attemptLifetimeMinutes;
    }
    generateToken(length = 32) {
        return crypto_1.default.randomBytes(length).toString("hex");
    }
    generateCode(length = 6) {
        return Array.from({ length }, () => Math.floor(Math.random() * 10)).join("");
    }
    now() {
        return new Date().toISOString();
    }
    expiresAt() {
        const date = new Date();
        date.setMinutes(date.getMinutes() + this.attemptLifetimeMinutes);
        return date.toISOString();
    }
    // Создаёт попытку и возвращает её id
    createAttempt(accountId, platform) {
        const token = this.generateToken();
        const code = this.generateCode();
        const expiresAt = this.expiresAt();
        const stmt = this.db.prepare(`
      INSERT INTO login_attempts
      (account_id, token, verification_code, status, provider_name, expires_at)
      VALUES (?, ?, ?, 'pending', ?, ?)
    `);
        const info = stmt.run(accountId, token, code, platform, expiresAt);
        if (info.lastInsertRowid) {
            return this.getByID(info.lastInsertRowid);
        }
        return null;
    }
    // Проверяет корректность token + code
    validateAttempt(token, code) {
        const stmt = this.db.prepare(`
      SELECT * FROM login_attempts
      WHERE token = ? AND verification_code = ? AND status = 'pending' AND expires_at > ?
    `);
        const row = stmt.get(token, code, this.now());
        return !!row;
    }
    checkConfirmToken(token) {
        const attempt = this.db.prepare(`SELECT * FROM login_attempts WHERE token = ?`).get(token);
        if (!attempt) {
            return { confirmed: false, message: "Attempt not found" };
        }
        if (attempt.status !== "confirmed") {
            return { confirmed: false, message: "Attempt not confirmed yet" };
        }
        const session = this.db.prepare(`
            SELECT token FROM sessions WHERE id = ?
        `).get(attempt.session_id);
        if (!session) {
            return { confirmed: false, message: "Session not found" };
        }
        return {
            confirmed: true,
            token: session.token
        };
    }
    // Активна ли попытка
    hasAttempt(token) {
        const stmt = this.db.prepare(`
      SELECT * FROM login_attempts
      WHERE token = ? AND status = 'pending' AND expires_at > ?
    `);
        const row = stmt.get(token, this.now());
        return !!row;
    }
    // Подтверждение попытки
    confirmAttempt(token, providerId) {
        const attempt = this.db.prepare(`
            SELECT id FROM login_attempts 
            WHERE token = ? AND status = 'pending' AND expires_at > ?
        `).get(token, this.now());
        if (!attempt)
            return null;
        this.db.prepare(`
            UPDATE login_attempts 
            SET status = 'confirmed', provider_id = ? 
            WHERE id = ?
        `).run(providerId, attempt.id);
        return attempt.id;
    }
    bindSession(attemptId, sessionId) {
        try {
            const result = this.db.prepare(`
                UPDATE login_attempts 
                SET session_id = ?
                WHERE id = ? AND status = 'confirmed'
            `).run(sessionId, attemptId);
            return result.changes > 0;
        }
        catch (error) {
            console.error('Error binding session:', error);
            return false;
        }
    }
    getValidAttempt(token, code) {
        const attempt = this.db.prepare(`
            SELECT id FROM login_attempts 
            WHERE token = ? AND verification_code = ? 
            AND status = 'pending' 
            AND expires_at > ?
        `).get(token, code, this.now());
        return attempt || null;
    }
    revokeAttempt(id) {
        const stmt = this.db.prepare(`DELETE FROM login_attempts WHERE id = ?`);
        stmt.run(id);
    }
    getProvider(token) {
        const stmt = this.db.prepare(`SELECT provider_name FROM login_attempts WHERE token = ?`);
        const row = stmt.get(token);
        return row?.provider_name || null;
    }
    getIDByToken(token) {
        const stmt = this.db.prepare(`SELECT id FROM login_attempts WHERE token = ?`);
        const row = stmt.get(token);
        return row?.id || null;
    }
    getByID(id) {
        try {
            const stmt = this.db.prepare(`SELECT * FROM login_attempts WHERE id = ?`);
            const row = stmt.get(id);
            return row || null;
        }
        catch (error) {
            console.error("Error fetching attempt by ID:", error);
            return null;
        }
    }
    getAll() {
        const rows = this.db.prepare(`SELECT * FROM login_attempts`).all();
        return rows;
    }
    expireAttempts() {
        const stmt = this.db.prepare(`
      DELETE FROM login_attempts
      WHERE expires_at <= ?
    `);
        stmt.run(this.now());
    }
}
exports.LoginAttemptService = LoginAttemptService;
