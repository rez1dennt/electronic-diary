import { AccountServiceInstance } from "../../services";
import { Request, Response } from 'express';

export class AccountController {
    constructor() {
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