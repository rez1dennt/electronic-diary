import { AccountServiceInstance, AuthSessionServiceInstance } from "../services";
import { Request, Response } from 'express';

export class AccountController {
    constructor() {
    }

    async createAccount(req: Request, res: Response) {
        try {
            const { token, username, encrypted_account_key, encrypted_iv, encrypted_validation, salt } = req.body;
            const session = AuthSessionServiceInstance.validateSession(token);
            
            if (session) {
                const account = AccountServiceInstance.createAccount(session.account_id, username, encrypted_account_key, encrypted_iv, encrypted_validation, salt);
                if (account) {
                    const resu = AccountServiceInstance.markProfileCompleted(account.id);
                    
                    if (resu) {
                        return res.json({ success: true });
                    }
                    return res.json({ success: false });
                }
                return res.json({ success: false });
            }
            return res.json({ success: false });
        } catch (error) {
            console.error('Error creating account:', error);
        }
    }

    async getAccountDataBySessionToken(req: Request, res: Response) {
        try {
            const { token } = req.body;
            const session = AuthSessionServiceInstance.validateSession(token);
            
            if (session) {
                const account = AccountServiceInstance.findByID(session.account_id);
                if (account) {
                    return res.json({ 
                        success: true,
                        account: {
                            uid: account.account_uid,
                            encrypted_key: account.encrypted_account_key,
                            encrypted_validation: account.encrypted_validation,
                            encrypted_iv: account.encrypted_iv,
                            salt: account.salt,
                            created_at: account.created_at,
                            updated_at: account.updated_at,
                            is_compilted: account.is_completed,
                        }
                    });
                }
            }
            return res.status(404).json({ 
                success: false,
                code: 404
            });
        } catch (error) {
            console.error('Error getting account data:', error);
        }
    }

    async checkUsername(req: Request, res: Response) {
        
    }

    async getAllAccounts(req: Request, res: Response) {
        try {
            const accounts = AccountServiceInstance.getAll();
            return res.json({ success: true, data: accounts });
        } catch (error) {
            console.error('Error getting accounts:', error);
            return res.status(500).json({ 
                success: false, 
                message: 'Internal server error' 
            });
        }
    }
}