import { LoginAttemptServiceInstance } from "../services";
import { Request, Response } from 'express';

export class LoginAttemptController {
    constructor() {
    }

    async checkUsername(req: Request, res: Response) {
        
    }

    async checkConfirmedToken(req: Request, res: Response) {
        try {
            const { token } = req.body;
            
            const result = await LoginAttemptServiceInstance.checkConfirmToken(token);
            console.log(result, token)
            if (result) {
                if (result.confirmed) {
                    return res.json({confirmed: true, token: result.token })
                } else {
                    return res.json({confirmed: false})
                }
            }
        } catch (error) {
            console.error('Error check comfirm token:', error);
            return res.status(500).json({ 
                success: false, 
                message: 'Internal server error' 
            });
        }
    }

    async getAll(req: Request, res: Response) {
        try {
            const accounts = await LoginAttemptServiceInstance.getAll();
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