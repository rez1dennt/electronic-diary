const API_URL = 'http://localhost:3001/api';
import { generateAccountKey, hashPassword, encryptWithPassword } from "./utils/crypto";

/**
 * Проверка доступности email
 */
export const checkEmailAPI = async (email) => {
    try {
        const requestBody = JSON.stringify({ email });
        
        const response = await fetch(`${API_URL}/auth/check-email`, {
            method: 'POST',
            headers: { 
                'Content-Type': 'application/json',
            },
            body: requestBody,
            credentials: 'include'
        });

        if (!response.ok) {
            const errorText = await response.text();
            throw new Error(`HTTP error! status: ${response.status}, body: ${errorText}`);
        }

        const result = await response.json();
        return result;
        
    } catch (error) {
        console.error('💥 Ошибка в checkEmailAPI:', error);
        return {
            available: false, // ❗️ Измените на false!
            message: 'Ошибка соединения с сервером'
        };
    }
};

/**
 * Регистрация нового пользователя
 * Клиент должен зашифровать accountKey паролем ДО отправки
 */
export const registerAPI = async (
    email,
    password, // bcrypt hash пароля
) => {
    try {
        const passwordHash = await hashPassword(password);
        const encryptedAccountKey = encryptWithPassword(password, generateAccountKey());

        const response = await fetch(`${API_URL}/auth/register`, {
            method: 'POST',
            headers: { 
                'Content-Type': 'application/json',
            },
            body: JSON.stringify( {
                email: email,
                passwordHash: passwordHash.hash,
                encryptedAccountKey: encryptedAccountKey,
                salt: passwordHash.salt
            }),
            credentials: 'include'
        });

        const data = await response.json();

        if (!response.ok) {
            return {
                success: false,
                message: data.error || 'Ошибка регистрации',
                error: data.error
            };
        }

        return {
            success: true,
            account: data.account,
            message: data.message || 'Аккаунт создан успешно'
        };
    } catch (error) {
        console.error('Ошибка регистрации:', error);
        return {
            success: false,
            message: 'Ошибка соединения с сервером'
        };
    }
};

export const getSaltAPI = async (email) => {
    try {
        const response = await fetch(`${API_URL}/auth/get-salt`, {
            method: 'POST',
            headers: { 
                'Content-Type': 'application/json',
                'Accept': 'application/json'
            },
            body: JSON.stringify({ email: email.trim() })
        });
        
        if (!response.ok) {
            const errorText = await response.text();
            console.log('❌ Ошибка ответа:', errorText);
            return null;
        }
        
        const data = await response.json();
        
        return data.salt;
        
    } catch (error) {
        console.error('💥 Ошибка в getSaltAPI:', error);
        return null;
    }
};

/**
 * Вход в систему
 */
export const loginAPI = async (email, password) => {
    try {
        const salt = await getSaltAPI(email);
        if (!salt) throw new Error('Пользователь не найден');

        const passwordHash = await hashPassword(password, salt);

        const response = await fetch(`${API_URL}/auth/login`, {
            method: 'POST',
            headers: { 
                'Content-Type': 'application/json',
            },
            body: JSON.stringify({
                email: email,
                passwordHash: passwordHash.hash,
            }),
            credentials: 'include'
        });

        const data = await response.json();

        if (!response.ok) {
            return {
                success: false,
                error: data.error || 'Ошибка авторизации'
            };
        }

        // Получаем сырой пароль (не хешированный) - для временного хранения
        const rawPassword = password; // Сохраняем сырой пароль
        
        // Сохраняем все данные в localStorage
        const accountData = {
            ...data.account,
            rawPassword: rawPassword, // ⚠️ ВНИМАНИЕ: это небезопасно!
        };
        
        localStorage.setItem('account', JSON.stringify(accountData));
        localStorage.setItem('groups', JSON.stringify(...data.groups));
        localStorage.setItem('userEmail', email);
        localStorage.setItem('isLoggedIn', 'true');
        
        // Сохраняем сырой пароль в sessionStorage (менее безопасно, но лучше чем localStorage)
        // sessionStorage очищается при закрытии вкладки
        sessionStorage.setItem('tempPassword', rawPassword);

        return {
            success: true,
            account: data.account,
            isLoggedIn: data.isLoggedIn,
        };
    } catch (error) {
        console.error('Ошибка входа:', error);
        return {
            success: false,
            error: 'Ошибка соединения с сервером'
        };
    }
};

/**
 * Выход из системы (если будешь делать сессии)
 */
export const logoutAPI = async () => {
    try {
        const response = await fetch(`${API_URL}/auth/logout`, {
            method: 'POST',
            credentials: 'include'
        });

        return await response.json();
    } catch (error) {
        console.error('Ошибка выхода:', error);
        return { success: false };
    }
};

/**
 * Проверка текущей сессии (если нужно)
 */
export const checkAuthAPI = async () => {
    try {
        const response = await fetch(`${API_URL}/auth/check`, {
            credentials: 'include'
        });

        if (!response.ok) {
            return { authenticated: false };
        }

        return await response.json();
    } catch (error) {
        return { authenticated: false };
    }
};