// apiService.js
import { DatabaseManager } from "../../components/Plugins/Storage/DatabaseManager";

export class RequestService {
    static async request(url, options = {}) {
        const defaultHeaders = {
            'Content-Type': 'application/json',
        };
        
        const response = await fetch(url, {
            ...options,
            headers: {
                ...defaultHeaders,
                ...options.headers,
            },
        });
        
        const data = await response.json();
        
        if (!response.ok) {
            // Обрабатываем ошибки авторизации
            if (response.status === 401 || response.status === 403 || response.status === 404) {
                this.handleAuthError();
            }
            
            const error = new Error(data.message || `Request failed: ${response.statusText}`);
            error.status = response.status;
            error.data = data;
            throw error;
        }
        
        return data;
    }
    
    static handleAuthError() {
        console.log('Ошибка авторизации, выполняем logout...');
        
        // Очищаем данные
        DatabaseManager.clear("keys");
        
        window.location.href = '/login';
    }
}