import { Database } from "better-sqlite3";
import crypto from "crypto";
import { LoginAttempt, Session, ConfirmTokenResponse } from "../types";

export class LoginAttemptService {
    private db: Database;
    private attemptLifetimeMinutes: number;

    constructor(db: Database, attemptLifetimeMinutes = 10) {
        this.db = db;
        this.attemptLifetimeMinutes = attemptLifetimeMinutes;
    }

    private generateToken(length = 32): string {
        return crypto.randomBytes(length).toString("hex");
    }

    private generateCode(length = 6): string {
        return Array.from({ length }, () => Math.floor(Math.random() * 10)).join("");
    }

    private now(): string {
        return new Date().toISOString();
    }

    private expiresAt(): string {
        const date = new Date();
        date.setMinutes(date.getMinutes() + this.attemptLifetimeMinutes);
        return date.toISOString();
    }

    // Создаёт попытку и возвращает её id
    createAttempt(accountId: number | null, platform: string): LoginAttempt | null {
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
            return this.getByID(info.lastInsertRowid as number);
        }
        return null;
    }

    // Проверяет корректность token + code
    validateAttempt(token: string, code: string): boolean {
        const stmt = this.db.prepare(`
      SELECT * FROM login_attempts
      WHERE token = ? AND verification_code = ? AND status = 'pending' AND expires_at > ?
    `);
            
        const row = stmt.get(token, code, this.now()) as LoginAttempt | undefined;
        return !!row;
    }

    checkConfirmToken(token: string): ConfirmTokenResponse {
        const attempt = this.db.prepare(`SELECT * FROM login_attempts WHERE token = ?`).get(token) as LoginAttempt;

        if (!attempt) {
            return { confirmed: false, message: "Attempt not found" };
        }

        if (attempt.status !== "confirmed") {
            return { confirmed: false, message: "Attempt not confirmed yet" };
        }

        const session = this.db.prepare(`
            SELECT token FROM sessions WHERE id = ?
        `).get(attempt.session_id) as Session;

        if (!session) {
            return { confirmed: false, message: "Session not found" };
        }

        return {
            confirmed: true,
            token: session.token
        };
    }

    // Активна ли попытка
    hasAttempt(token: string): boolean {
        const stmt = this.db.prepare(`
      SELECT * FROM login_attempts
      WHERE token = ? AND status = 'pending' AND expires_at > ?
    `);
        const row = stmt.get(token, this.now()) as LoginAttempt | undefined;
        return !!row;
    }

    // Подтверждение попытки
    confirmAttempt(token: string, providerId: number): number | null {
        const attempt = this.db.prepare(`
            SELECT id FROM login_attempts 
            WHERE token = ? AND status = 'pending' AND expires_at > ?
        `).get(token, this.now()) as { id: number } | undefined;

        if (!attempt) return null;

        this.db.prepare(`
            UPDATE login_attempts 
            SET status = 'confirmed', provider_id = ? 
            WHERE id = ?
        `).run(providerId, attempt.id);

        return attempt.id;
    }

    bindSession(attemptId: number, sessionId: number): boolean {
        try {
            const result = this.db.prepare(`
                UPDATE login_attempts 
                SET session_id = ?
                WHERE id = ? AND status = 'confirmed'
            `).run(sessionId, attemptId);
            
            return result.changes > 0;
        } catch (error) {
            console.error('Error binding session:', error);
            return false;
        }
    }

    getValidAttempt(token: string, code: string): { id: number } | null {
        const attempt = this.db.prepare(`
            SELECT id FROM login_attempts 
            WHERE token = ? AND verification_code = ? 
            AND status = 'pending' 
            AND expires_at > ?
        `).get(token, code, this.now()) as { id: number } | undefined;
        
        return attempt || null;
    }

    revokeAttempt(id: number): void {
        const stmt = this.db.prepare(`DELETE FROM login_attempts WHERE id = ?`);
        stmt.run(id);
    }

    getProvider(token: string): string | null {
        const stmt = this.db.prepare(`SELECT provider_name FROM login_attempts WHERE token = ?`);
        const row = stmt.get(token) as { provider_name: string } | undefined;
        return row?.provider_name || null;
    }

    getIDByToken(token: string): number | null {
        const stmt = this.db.prepare(`SELECT id FROM login_attempts WHERE token = ?`);
        const row = stmt.get(token) as { id: number } | undefined;
        return row?.id || null;
    }

    getByID(id: number): LoginAttempt | null {
        try {
            const stmt = this.db.prepare(`SELECT * FROM login_attempts WHERE id = ?`);
            const row = stmt.get(id) as LoginAttempt | undefined;
            return (row as LoginAttempt) || null;
        } catch (error) {
            console.error("Error fetching attempt by ID:", error);
            return null;
        }
    }
    
    getAll(): LoginAttempt[] {
        const rows = this.db.prepare(`SELECT * FROM login_attempts`).all() as LoginAttempt[];
        return rows;
    }

    expireAttempts(): void {
        const stmt = this.db.prepare(`
      DELETE FROM login_attempts
      WHERE expires_at <= ?
    `);
        stmt.run(this.now());
    }
}
