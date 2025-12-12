const API_URL = process.env.REACT_APP_API_URL || "http://localhost:5000/api";

// Базовые функции для работы с API
export const api = {
    // Авторизация
    async login(email, password) {
        const response = await fetch(`${API_URL}/login`, {
            method: "POST",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify({ email, password }),
        });
        return response.json();
    },

    // Регистрация
    async register(userData) {
        const response = await fetch(`${API_URL}/register`, {
            method: "POST",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify(userData),
        });
        return response.json();
    },

    // Проверка сервера
    async test() {
        const response = await fetch(`${API_URL}/test`);
        return response.json();
    },
};
