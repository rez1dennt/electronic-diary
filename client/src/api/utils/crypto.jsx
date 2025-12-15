// utils/cryptoUtils.jsx
/**
 * Генерация случайного ключа аккаунта
 */
export const generateAccountKey = () => {
    const array = new Uint8Array(32);
    window.crypto.getRandomValues(array);
    return Array.from(array, byte => byte.toString(16).padStart(2, '0')).join('');
};

/**
 * Хеширование пароля с солью (упрощённый вариант - для продакшена используйте bcrypt)
 */
export const hashPassword = async (password, salt = '') => {
    if (!salt) {
        salt = generateSalt();
    }

    const encoder = new TextEncoder();
    const data = encoder.encode(password + salt);
    const hashBuffer = await window.crypto.subtle.digest('SHA-256', data);
    const hashArray = Array.from(new Uint8Array(hashBuffer));
    const hashHex = hashArray.map(b => b.toString(16).padStart(2, '0')).join('');
    
    return {
        hash: hashHex,
        salt: salt
    };
};

/**
 * Генерация соли
 */
export const generateSalt = () => {
    const array = new Uint8Array(16);
    window.crypto.getRandomValues(array);
    return Array.from(array, byte => byte.toString(16).padStart(2, '0')).join('');
};

/**
 * Простое шифрование ключа аккаунта паролем (демо-версия)
 * ВАЖНО: В продакшене используйте Web Crypto API с AES-GCM
 */
export const encryptWithPassword = (text, password) => {
    // Демо-шифрование XOR (НЕ для продакшена!)
    let result = '';
    for (let i = 0; i < text.length; i++) {
        const charCode = text.charCodeAt(i) ^ password.charCodeAt(i % password.length);
        result += String.fromCharCode(charCode);
    }
    return btoa(result); // base64 для безопасной передачи
};

/**
 * Валидация пароля на клиенте
 */
export const validatePassword = (password) => {
    const errors = [];
    
    if (password.length < 8) {
        errors.push('Пароль должен содержать минимум 8 символов');
    }
    
    if (!/\d/.test(password)) {
        errors.push('Пароль должен содержать хотя бы одну цифру');
    }
    
    return {
        isValid: errors.length === 0,
        errors
    };
};

/**
 * Проверка совпадения паролей
 */
export const passwordsMatch = (password, confirmPassword) => {
    return password === confirmPassword;
};