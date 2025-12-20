"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.AccountController = void 0;
const services_1 = require("../../services");
class AccountController {
    constructor() {
    }
    async checkUsername(req, res) {
    }
    async getAllAccounts(req, res) {
        try {
            const accounts = services_1.AccountServiceInstance.getAll();
            return res.json({ success: true, data: accounts });
        }
        catch (error) {
            console.error('Error getting accounts:', error);
            return res.status(500).json({
                success: false,
                message: 'Internal server error'
            });
        }
    }
}
exports.AccountController = AccountController;
