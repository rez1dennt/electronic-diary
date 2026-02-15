import { checkAttempt, createAttempt } from "../responces/attempts";
import { DatabaseManager } from "../../components/Plugins/Storage/DatabaseManager";
import { CookieManager } from "../../components/Plugins/Storage/CookieManager";

class AttemptService {
    constructor() {
    }

    async createAttempt(platform) {
        try {
            const response = await createAttempt(platform);

            if (response.success) {
                return {
                    success: true,
                    code: response.code,
                    token: response.token,
                };
            }
            else {
                return {
                    success: false
                };
            }
        } catch (error) {
            console.error('Creating Attempt error:', error);
            return {
                success: false,
                error: error.message
            };
        }
    }

    async checkAttempt(token) { // возращает сессию если попытка успешна
        try {
            const response = await checkAttempt(token);

            if (response.confirmed) {
                await DatabaseManager.set("keys", "session_token", response.token)
                // CookieManager.set("session_token", response.data.token, 30);

                return {
                    success: true,
                    token: response.token,
                };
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
}

export const AttemptServiceInstance = new AttemptService();
