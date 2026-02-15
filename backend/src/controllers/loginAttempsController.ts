import {
    LoginAttemptServiceInstance,
    AccountServiceInstance,
    AuthSessionServiceInstance,
} from "../services";
import { Request, Response } from "express";

export class LoginAttemptController {
    constructor() { }

    async createAttempt(req: Request, res: Response) {
        try {
            const { platform } = req.body;
            const attempt = await LoginAttemptServiceInstance.createAttempt(
                null,
                platform,
            );
            if (attempt) {
                return res.json({
                    success: true,
                    status: "ok",
                    token: attempt.token,
                    code: attempt.verification_code,
                });
            }
            return res.json({
                success: false,
                status: "failed",
            });
        } catch (error) {
            console.error("Error check comfirm token:", error);
            return res.status(500).json({
                success: false,
                message: "Internal server error",
            });
        }
    }

    async checkConfirmedToken(req: Request, res: Response) {
        try {
            const { token } = req.body;

            const result = await LoginAttemptServiceInstance.checkConfirmToken(token);

            if (result) {
                if (result.confirmed) {
                    return res.json({ confirmed: true, token: result.token });
                } else {
                    return res.json({ confirmed: false });
                }
            }
        } catch (error) {
            console.error("Error check comfirm token:", error);
            return res.status(500).json({
                success: false,
                message: "Internal server error",
            });
        }
    }

    async checkCodeWithBind(req: Request, res: Response) {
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
            const attempt = await LoginAttemptServiceInstance.getValidAttempt(token, code);
            if (!attempt) {
                return res.status(401).json({
                    success: false,
                    message: 'Invalid or expired verification code'
                });
            }

            // 2. Ищем существующий аккаунт
            let account = await AccountServiceInstance.findByPlatform(platform, platform_user_id);
            let isNewAccount = false;
            let providerId: number | null = null;

            if (account) {
                // Существующий пользователь
                providerId = await AccountServiceInstance.getProviderIdByPlatform(platform, account.id);
            } else {
                // Новый пользователь
                const newAccount = await AccountServiceInstance.createEmptyUser();
                if (!newAccount) {
                    return res.status(500).json({
                        success: false,
                        message: 'Failed to create user account'
                    });
                }

                account = newAccount;
                isNewAccount = true;

                // Привязываем платформу к новому аккаунту
                providerId = await AccountServiceInstance.bindPlatform(account.id, platform, platform_user_id);
            }

            if (!providerId || !account) {
                return res.status(500).json({
                    success: false,
                    message: 'Failed to process platform binding'
                });
            }

            // 3. Подтверждаем попытку входа (получаем ID подтвержденной попытки)
            const confirmedAttemptId = await LoginAttemptServiceInstance.confirmAttempt(token, providerId);
            if (!confirmedAttemptId) {
                return res.status(500).json({
                    success: false,
                    message: 'Failed to confirm login attempt'
                });
            }

            // 4. Создаем сессию
            const session = await AuthSessionServiceInstance.createSession(account.id);
            if (!session) {
                return res.status(500).json({
                    success: false,
                    message: 'Failed to create session'
                });
            }

            // 5. Связываем сессию с подтвержденной попыткой входа
            const isBound = await LoginAttemptServiceInstance.bindSession(confirmedAttemptId, session.id);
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

        } catch (error) {
            console.error('Error in checkSession_Code_UserID:', error);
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
            console.error("Error getting accounts:", error);
            return res.status(500).json({
                success: false,
                message: "Internal server error",
            });
        }
    }
}
