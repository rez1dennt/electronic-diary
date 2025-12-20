import { checkSession, checkConfirmedLogin } from "../responces/auth";
import { DatabaseManager } from "../../components/Plugins/Storage/DatabaseManager";

class AuthService {
    constructor() {
    }

    async checkSession(token, platform) {
        try {
            const response = await checkSession(token, platform);
            if (response.success) {
                await DatabaseManager.set("keys", "auth_token", response.data.token);
                await DatabaseManager.set("keys", "auth_user", response.data.user);

                return {
                    success: true,
                    needsCode: false,
                    token: response.data.token,
                    uset: response.data.user
                };
            }
            else {
                await DatabaseManager.delete("keys", "login_token");
                await DatabaseManager.delete("keys", "login_code");
                await DatabaseManager.set("keys", "login_token", response.data.token);
                await DatabaseManager.set("keys", "login_code", response.data.code);

                return {
                    success: false,
                    needsCode: true,
                    token: response.data.token,
                    code: response.data.code
                };
            }
        } catch (error) {
            console.error('Check session error:', error);
            return {
                success: false,
                error: error.message
            };
        }
    }

    async checkConfirm(token) {
        const response = await checkConfirmedLogin(token);

        if (response.confirmed) {
            await DatabaseManager.set("keys", "auth_token", response.token);
        }
        return response
    }
}

export const AuthServiceInstance = new AuthService();
