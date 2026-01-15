import { AccountServiceInstance, AuthSessionServiceInstance } from "../services";
import { Request, Response } from 'express';

export class AccountController {
    constructor() {
    }

    async createAccount(req: Request, res: Response) {
        try {
            // НЕ проверяем сессию - она уже проверена middleware!
            // Пользователь доступен через req.user
            
            if (!req.user) {
                return res.status(401).json({ success: false });
            }
            
            const { username, public_key, private_key, hash, salt, iv } = req.body;
            console.log(req.user)
            console.log(req.body)
            
            // Используем req.user.id вместо session.account_id
            const account = await AccountServiceInstance.createAccount(
                req.user.id, // <-- Вот это ключевое изменение!
                username,
                public_key, 
                private_key, 
                hash, 
                salt,
                iv
            );
            
            if (account) {
                const resu = await AccountServiceInstance.markProfileCompleted(account.id);
                return res.json({ success: resu });
            }
            
            return res.json({ success: false });
            
        } catch (error) {
            console.error('Error creating account:', error);
            return res.status(500).json({ success: false, error: 'Internal error' });
        }
    }

    async getAccountDataBySessionToken(req: Request, res: Response) {
        try {
            // Тоже не проверяем сессию - она уже есть
            if (!req.user) {
                return res.status(401).json({ success: false, code: 401 });
            }
            
            // Используем req.user напрямую
            return res.json({ 
                success: true,
                account: {
                    uid: req.user.account_uid,
                    public_key: req.user.public_key,
                    private_key: req.user.private_key,
                    salt: req.user.salt,
                    iv: req.user.iv,
                    is_completed: req.user.is_completed,
                }
            });
            
        } catch (error) {
            console.error('Error getting account data:', error);
            return res.status(500).json({ success: false });
        }
    }

    async checkUsername(req: Request, res: Response) {
        
    }

    async getAllAccounts(req: Request, res: Response) {
        try {
            const accounts = await AccountServiceInstance.getAll();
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