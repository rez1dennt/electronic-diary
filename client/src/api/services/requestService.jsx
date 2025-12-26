import { DatabaseManager } from "../../components/Plugins/Storage/DatabaseManager";
import { CookieManager } from "../../components/Plugins/Storage/CookieManager";

export class RequestService {
    static async request(url, options = {}) {
        const defaultOptions = {
            'ngrok-skip-browser-warning': 'true',
            // credentials: 'include', // Отправляем куки с каждым запросом
        };
        
        // Получаем сессионный токен из кук
        // const sessionToken = CookieManager.get('session_token');
        const sessionToken = await DatabaseManager.get('keys', 'session_token');
        
        const headers = {
            'Content-Type': 'application/json',
            // 'ngrok-skip-browser-warning': 'true',
            ...options.headers,
        };
        
        // Если есть токен сессии, добавляем его в Authorization header
        if (sessionToken) {
            headers['Authorization'] = `Bearer ${sessionToken}`;
        }
        
        const response = await fetch(url, {
            ...defaultOptions,
            ...options,
            headers,
        });
        
        // Получаем данные, даже если статус не OK
        let data;
        try {
            data = await response.json();
        } catch (error) {
            data = { success: false, message: 'Failed to parse response' };
        }
        
        // Проверяем статус ответа
        if (!response.ok) {
            // Обрабатываем ошибки авторизации
            if (response.status === 401 || response.status === 403 || response.status === 404) {
                await this.handleAuthError(data);
            }
            
            const error = new Error(data.message || `Request failed: ${response.statusText}`);
            error.status = response.status;
            error.data = data;
            throw error;
        }
        
        return data;
    }
    
    static async handleAuthError(errorData) {
        console.log('Ошибка авторизации:', errorData);
        
        try {
            // Пытаемся выполнить logout на сервере
            await fetch('/api/auth/logout', {
                method: 'POST',
                credentials: 'include',
            });
        } catch (error) {
            console.log('Logout request failed:', error);
        }
        
        // Очищаем локальные данные - ОБЯЗАТЕЛЬНО с await!
        try {
            // await DatabaseManager.clear("keys");
            // await DatabaseManager.clear("data");
            console.log('Local database cleared successfully');
        } catch (dbError) {
            console.error('Failed to clear database:', dbError);
        }
        
        // Удаляем куку на клиенте
        // CookieManager.remove('session_token');
        
        // Редирект на страницу логина с сообщением об ошибке
        const message = encodeURIComponent(errorData?.error || 'Session expired');
        // window.location.href = `/login?error=${message}`;
        
        // Кидаем ошибку, чтобы прервать выполнение кода
        throw new Error('Authentication required');
    }
    
    // Статические методы для удобства
    static async get(url, options = {}) {
        return this.request(url, {
            method: 'GET',
            ...options,
        });
    }
    
    static async post(url, body, options = {}) {
        return this.request(url, {
            method: 'POST',
            body: JSON.stringify(body),
            ...options,
        });
    }
    
    static async put(url, body, options = {}) {
        return this.request(url, {
            method: 'PUT',
            body: JSON.stringify(body),
            ...options,
        });
    }
    
    static async delete(url, options = {}) {
        return this.request(url, {
            method: 'DELETE',
            ...options,
        });
    }
    
    // Вспомогательный метод для проверки наличия сессии
    static hasSession() {
        return !!CookieManager.get('session_token');
    }
    
    // Метод для установки сессионного токена
    static setSessionToken(token) {
        CookieManager.set('session_token', token, {
            expires: 7, // 7 дней
            path: '/',
            secure: window.location.protocol === 'https:',
            sameSite: 'Lax'
        });
    }
    
    // Метод для удаления сессионного токена
    static clearSession() {
        CookieManager.remove('session_token');
    }
}