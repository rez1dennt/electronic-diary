"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.SessionController = void 0;
const services_1 = require("../services");
class SessionController {
    constructor() {
    }
    async check(req, res) {
        try {
            const { token } = req.body;
            const session = await services_1.AuthSessionServiceInstance.validateSession(token);
            if (session) {
                const user = await services_1.AccountServiceInstance.findByID(session.account_id);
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
        }
        catch {
            return res.status(500).json({
                success: false,
                message: 'AuthSessionController.checkSession.catchError'
            });
        }
    }
}
exports.SessionController = SessionController;
