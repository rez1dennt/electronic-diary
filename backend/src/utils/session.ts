// backend/src/utils/session.ts
import db from "../db/sqlite";
import {Session} from "../types/db";

export function createSession(accountId: number, userAgent?: string, ip?: string): string {
	const token = crypto.randomBytes(32).toString('hex');
	const expiresAt = new Date(Date.now() + 30 * 24 * 60 * 60 * 1000); // 30 дней
	
	db.prepare(`
        INSERT INTO sessions (account_id, token, expires_at, user_agent, ip_address)
        VALUES (?, ?, ?, ?, ?)
    `).run(accountId, token, expiresAt.toISOString(), userAgent, ip);
	
	return token;
}

export function validateSession(token: string): Session | null {
	const session = db.prepare(`
        SELECT * FROM sessions
        WHERE token = ? AND expires_at > datetime('now')
    `).get(token) as Session;
	
	return session || null;
}
