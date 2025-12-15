import { Account } from "../types/db";
import db from "../db/sqlite";

export async function getAccountByUid(owner_uid: string): Promise<Account | undefined> {
    try {
        if (!owner_uid) {
            return undefined;
        }

        const account = db.prepare(`
            SELECT * FROM accounts
            WHERE account_uid = ?
        `).get(owner_uid) as Account | undefined;

        return account;
        
    } catch (error) {
        console.error('Error getting account by UID:', error);
        return undefined;
    }
    // УБРАТЬ db.close()! Не закрывайте соединение здесь
}