import { API_URL } from ".";
import { RequestService } from "../services/requestService";

export async function createAccount(token, username,  encrypted_account_key, encrypted_iv, encrypted_validation, salt) {
    const response = await fetch(`${API_URL}/account/createAccount`, {
        method: 'POST',
        headers: {
            'Content-Type': 'application/json',
        },
        body: JSON.stringify({
            token: token,
            username: username,
            encrypted_account_key: encrypted_account_key,
            encrypted_iv: encrypted_iv,
            encrypted_validation: encrypted_validation,
            salt: salt
        }),
    });
    if (!response.ok) throw new Error(`POST failed: ${response.statusText}`);
    return response.json();
}

export async function getAllDataBySessionToken(token) {
    try {
        const data = await RequestService.request(`${API_URL}/account/getDataBySession`, {
            method: 'POST',
            body: JSON.stringify({ token }),
        });
        
        return data;
    } catch (error) {
        // Если это не ошибка авторизации, пробрасываем дальше
        if (![401, 403, 404].includes(error.status)) {
            throw error;
        }
        // Для ошибок авторизации ничего не делаем - редирект уже выполнен
    }
}