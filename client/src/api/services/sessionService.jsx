import { checkSession, checkCode } from "../responces/session";
import { DatabaseManager } from "../../components/Plugins/Storage/DatabaseManager";
import { CookieManager } from "../../components/Plugins/Storage/CookieManager";

class SessionService {
    constructor() {
    }

    async check(token) { // возращает сессию если попытка успешна
        try {
            const response = await checkSession(token);

            if (response.success) {
                // CookieManager.set("session_token", response.data.token, 30);
                return response;
            }
            return {
                success: false
            };
        } catch (error) {
            console.error('Check session error:', error);
            return {
                success: false,
                error: error.message
            };
        }
    }

    async checkCode(platform, token, code, platform_id) { // возращает сессию если попытка успешна
        try {
            const response = await checkCode(platform, token, code, platform_id);

            return response.success;
        } catch (error) {
            console.error('Check session error:', error);
            return {
                success: false,
                error: error.message
            };
        }
    }
}

export const SessionServiceInstance = new SessionService();
