"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.AuthSessionController = void 0;
const services_1 = require("../../services");
class AuthSessionController {
    constructor() {
    }
    async checkSession(req, res) {
        try {
            const { token, platform } = req.body;
            const session = services_1.AuthSessionServiceInstance.validateSession(token);
            if (session) {
                return res.json({
                    success: true,
                    data: {
                        token: session.token,
                        user: session.account_id // в uid преобразовать
                    }
                });
            }
            else {
                const attempt = services_1.LoginAttemptServiceInstance.createAttempt(null, platform);
                if (attempt) {
                    return res.json({
                        success: false,
                        data: {
                            token: attempt.token,
                            code: attempt.verification_code
                        }
                    });
                }
                return res.status(500).json({
                    success: false,
                    message: 'AuthSessionController.checkSession.Error -> Attempt'
                });
            }
        }
        catch {
            return res.status(500).json({
                success: false,
                message: 'AuthSessionController.checkSession.catchError'
            });
        }
    }
    async checkSession_Code_UserID(req, res) {
        try {
            const { platform, token, code, platform_user_id } = req.body;
            // Валидация входных данных
            if (!platform || !token || !code || !platform_user_id) {
                return res.status(400).json({
                    success: false,
                    message: 'Missing required fields: platform, token, code, platform_user_id'
                });
            }
            // 1. Проверяем попытку входа
            const attempt = services_1.LoginAttemptServiceInstance.getValidAttempt(token, code);
            if (!attempt) {
                return res.status(401).json({
                    success: false,
                    message: 'Invalid or expired verification code'
                });
            }
            // 2. Ищем существующий аккаунт
            let account = services_1.AccountServiceInstance.findByPlatform(platform, platform_user_id);
            let isNewAccount = false;
            let providerId = null;
            if (account) {
                // Существующий пользователь
                providerId = services_1.AccountServiceInstance.getProviderIdByPlatform(platform, account.id);
            }
            else {
                // Новый пользователь
                const newAccount = services_1.AccountServiceInstance.createEmptyUser();
                if (!newAccount) {
                    return res.status(500).json({
                        success: false,
                        message: 'Failed to create user account'
                    });
                }
                account = newAccount;
                isNewAccount = true;
                // Привязываем платформу к новому аккаунту
                providerId = services_1.AccountServiceInstance.bindPlatform(account.id, platform, platform_user_id);
            }
            if (!providerId || !account) {
                return res.status(500).json({
                    success: false,
                    message: 'Failed to process platform binding'
                });
            }
            // 3. Подтверждаем попытку входа (получаем ID подтвержденной попытки)
            const confirmedAttemptId = services_1.LoginAttemptServiceInstance.confirmAttempt(token, providerId);
            if (!confirmedAttemptId) {
                return res.status(500).json({
                    success: false,
                    message: 'Failed to confirm login attempt'
                });
            }
            // 4. Создаем сессию
            const session = services_1.AuthSessionServiceInstance.createSession(account.id);
            if (!session) {
                return res.status(500).json({
                    success: false,
                    message: 'Failed to create session'
                });
            }
            // 5. Связываем сессию с подтвержденной попыткой входа
            const isBound = services_1.LoginAttemptServiceInstance.bindSession(confirmedAttemptId, session.id);
            if (!isBound) {
                console.warn(`Failed to bind session ${session.id} to attempt ${confirmedAttemptId}`);
                // Не прерываем процесс, так как сессия уже создана
            }
            // 6. Формируем ответ
            const responseData = {
                token: session.token,
                refresh_token: session.refresh_token,
                account: {
                    uid: account.account_uid,
                    username: account.username,
                    id: account.id,
                    is_new: isNewAccount
                },
                session: {
                    expires_at: session.expires_at,
                    token_type: session.token_type
                },
                platform: {
                    name: platform,
                    user_id: platform_user_id,
                    provider_id: providerId
                }
            };
            return res.json({
                success: true,
                data: responseData,
                message: isNewAccount
                    ? 'New account created and logged in'
                    : 'Successfully logged in'
            });
        }
        catch (error) {
            console.error('Error in checkSession_Code_UserID:', error);
            return res.status(500).json({
                success: false,
                message: 'Internal server error'
            });
        }
    }
    async getAll(req, res) {
        try {
            const accounts = services_1.AuthSessionServiceInstance.getAll();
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
exports.AuthSessionController = AuthSessionController;
