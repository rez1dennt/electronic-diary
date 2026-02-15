import { AuthSessionServiceInstance, LoginAttemptServiceInstance, AccountServiceInstance } from "../services";
import { Request, Response } from 'express';


export class SessionController {
    constructor() {
    }

    async check(req: Request, res: Response) {  // проверка токена
        try {
            const { token } = req.body;
            const session = await AuthSessionServiceInstance.validateSession(token);
            
            if (session) {
                const user = await AccountServiceInstance.findByID(session.account_id);

                if (user) {
                    return res.json({
                        success: true,
                        data: {
                            token: session.token,
                            publicKey: user.public_key,
                            privateKey: user.private_key,
                            iv: user.iv,
                            salt: user.salt,
                            is_completed: user.is_completed,
                            username: user.account_uid,
                        },
                    });
                }
                
            }

            return res.json({
                success: false
            });
        } catch {
            return res.status(500).json({
                success: false,
                message: 'AuthSessionController.checkSession.catchError'
            })
        }
    }

    async getAll(req: Request, res: Response) {
        try {
            const accounts = await AuthSessionServiceInstance.getAll();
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