"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.LoginAttemptController = void 0;
const services_1 = require("../services");
class LoginAttemptController {
    constructor() {
    }
    async checkUsername(req, res) {
    }
    async checkConfirmedToken(req, res) {
        try {
            const { token } = req.body;
            const result = await services_1.LoginAttemptServiceInstance.checkConfirmToken(token);
            console.log(result, token);
            if (result) {
                if (result.confirmed) {
                    return res.json({ confirmed: true, token: result.token });
                }
                else {
                    return res.json({ confirmed: false });
                }
            }
        }
        catch (error) {
            console.error('Error check comfirm token:', error);
            return res.status(500).json({
                success: false,
                message: 'Internal server error'
            });
        }
    }
    async getAll(req, res) {
        try {
            const accounts = await services_1.LoginAttemptServiceInstance.getAll();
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
exports.LoginAttemptController = LoginAttemptController;
