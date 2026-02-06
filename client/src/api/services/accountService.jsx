import { createAccount, getAllDataBySessionToken } from "../responces/account";
import { DatabaseManager } from "../../components/Plugins/Storage/DatabaseManager";
import { encryptPrivateKeyWithPassword, generateSalt, generateRSAKeyPair, exportPrivateKey, exportPublicKey, generateHash } from "./cryptoService";

class AccountService {
    constructor() {}

    async getDataBySession() {
        try {
            const response = await getAllDataBySessionToken();

            if (response.success) {
                // Сохраняем данные в локальное хранилище
                await DatabaseManager.set("keys", "account_enc_key", response.account.private_key);
                await DatabaseManager.set("keys", "account_iv", response.account.iv);
                await DatabaseManager.set("keys", "account_salt", response.account.salt);
                await DatabaseManager.set("data", "public_key", response.account.public_key);

                return {
                    success: true,
                    account: {...response.account},
                    is_completed: response.account.is_completed
                };
            }

            return {
                success: false,
                message: response.message || "Ошибка получения данных",
                is_completed: false,
            };
        } catch (error) {
            console.error(`Error ${error}`);
            return {
                success: false,
                message: error.message,
                is_completed: false,
            };
        }
    }

    async createAccount(username, password) {
        try {

            // 1. Генерируем соль для пароля
            const salt = generateSalt(); // 32 байта в base64
            
            // 2. Генерируем пару ключей RSA (публичный/приватный)
            const keyPair = await generateRSAKeyPair();
            
            // 3. Экспортируем ключи
            const privateKeyPem = await exportPrivateKey(keyPair.privateKey);
            const publicKeyPem = await exportPublicKey(keyPair.publicKey);
            
            // 4. Шифруем приватный ключ с помощью пароля пользователя
            const encryptedPrivateKey = await encryptPrivateKeyWithPassword(
                privateKeyPem, 
                password, 
                salt
            );

            console.log("Ключи созданы:", {
                privateKeyLength: privateKeyPem.length,
                publicKeyLength: publicKeyPem.length,
                saltLength: salt.length,
                publicKeyPreview: publicKeyPem.substring(0, 100) + "...",
                privateKeyPempreview: privateKeyPem.substring(0, 100) + "..."
            });

            const validationHash = await generateHash(password, salt)

            // 5. Отправляем данные на сервер
            const response = await createAccount(
                username,
                publicKeyPem, // публичный ключ в PEM формате
                encryptedPrivateKey.encryptedKey, // зашифрованный приватный ключ
                validationHash, // validation (можно оставить пустым или добавить хеш)
                salt, // соль для пароля
                encryptedPrivateKey.iv // IV для шифрования
            );

            console.log(response)

            if (response.success) {
                // Сохраняем данные локально
                await DatabaseManager.set("data", "username", username);
                await DatabaseManager.set("keys", "account_enc_key", encryptedPrivateKey.encryptedKey);
                await DatabaseManager.set("keys", "account_iv", encryptedPrivateKey.iv);
                await DatabaseManager.set("keys", "account_salt", salt);
                await DatabaseManager.set("data", "public_key", publicKeyPem);

                console.log("Аккаунт успешно создан");
                return {
                    success: true,
                    message: "Аккаунт создан успешно",
                    username: username,
                    salt: salt
                };
            } else {
                throw new Error(response.message || "Ошибка создания аккаунта");
            }
            
        } catch (error) {
            console.error("ELSE Ошибка создания аккаунта:", error);
            throw error;
        }
    }

    async decryptAccountKey(encryptedKeyBase64, ivBase64, saltBase64, password) {
        try {
            // Здесь будет логика расшифровки приватного ключа при входе
            // Используй crypto.subtle.decrypt
            
            // 1. Создаем ключ из пароля и соли
            // 2. Расшифровываем приватный ключ
            // 3. Импортируем ключ обратно в CryptoKey
            
            // Эта функция будет использоваться при входе в аккаунт
            console.log("Расшифровка ключа аккаунта...");
            
            // TODO: Реализовать логику расшифровки
            
            return null;
        } catch (error) {
            console.error("Ошибка расшифровки ключа:", error);
            throw error;
        }
    }
}

export const AccountServiceInstance = new AccountService();