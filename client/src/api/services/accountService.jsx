import { createAccount, getAllDataBySessionToken } from "../responces/account";
import { DatabaseManager } from "../../components/Plugins/Storage/DatabaseManager";
import { generateEncryptionKey, encryptKeyWithPassword, generateSalt } from "./cryptoService";

class AccountService {
    constructor() {
    }

    async getDataBySession(token) {
        try {
            if (!token) {
                throw new Error("Токен аутентификации не найден");
            }

            const response = await getAllDataBySessionToken(token);
            console.log(response)

            if (response.success) {
                await DatabaseManager.set("data", "username", response.account.uid);
                await DatabaseManager.set("keys", "encrypted_account_key", response.account.encrypted_key);
                await DatabaseManager.set("keys", "encrypted_account_key_iv", response.account.encrypted_iv);
                await DatabaseManager.set("keys", "encrypted_account_key_salt", response.account.salt);

                return {
                    success: true,
                    account: {...response.account},
                    is_compilted: response.account.is_compilted
                };
            }
        } catch (error) {
            console.log(`Error ${error}`);
        }
    }

    async createAccount(token, username, password) {
        try {
            if (!token) {
                throw new Error("Токен аутентификации не найден");
            }

            // 1. Генерируем соль (просто вызови функцию)
            const salt = generateSalt(); // 32 байта в base64
            
            // 2. Генерируем мастер-ключ аккаунта
            const keyData = await generateEncryptionKey();
            
            // 3. Шифруем ключ аккаунта паролем пользователя
            const encryptedData = await encryptKeyWithPassword(
                keyData.keyHex, 
                password, 
                salt
            );

            console.log(keyData.keyHex, password, salt)
            console.log(encryptedData.encryptedKey, encryptedData.iv)

            // 4. Отправляем данные на сервер
            const response = await createAccount(
                token,
                username,
                encryptedData.encryptedKey, // зашифрованный ключ
                encryptedData.iv,           // IV для расшифровки
                '',
                salt                        // соль для пароля
            );

            if (response.success) {
                
                console.log("Аккаунт успешно создан");
                return {
                    success: true,
                    message: "Аккаунт создан успешно",
                    key: encryptedData.encryptedKey,
                    iv: encryptedData.iv,
                    salt: salt
                };
            } else {
                throw new Error(response.message || "Ошибка создания аккаунта");
            }
            
        } catch (error) {
            console.error("Ошибка создания аккаунта:", error);
            throw error;
        }
    }

    // Дополнительно: функция для расшифровки ключа при логине
    async decryptAccountKey(encryptedKeyBase64, ivBase64, saltBase64, password) {
        // Твоя логика расшифровки здесь
        // Используй crypto.subtle.decrypt
    }
}

export const AccountServiceInstance = new AccountService();