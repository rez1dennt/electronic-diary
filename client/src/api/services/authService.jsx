import { checkSession, checkConfirmedLogin } from "../responces/auth";
import { DatabaseManager } from "../../components/Plugins/Storage/DatabaseManager";
import { CookieManager } from "../../components/Plugins/Storage/CookieManager";

class AuthService {
    constructor() {
    }

    async checkSession(token, platform) {
        try {
            const response = await checkSession(token, platform);
            if (response.success) {
                await DatabaseManager.set("keys", "session_token", response.data.token)
                // CookieManager.set("session_token", response.data.token, 30);

                return {
                    success: true,
                    needsCode: false,
                    token: response.data.token,
                };
            }
            else {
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
            await DatabaseManager.set("keys", "session_token", response.token)
            // CookieManager.set("session_token", response.token, 30);
        }
        return response
    }
}

export const AuthServiceInstance = new AuthService();
