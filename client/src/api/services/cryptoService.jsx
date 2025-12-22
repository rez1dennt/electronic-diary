// Простая генерация соли
export const generateSalt = () => {
    const saltBytes = new Uint8Array(32); // 256 бит
    crypto.getRandomValues(saltBytes);
    return arrayBufferToBase64(saltBytes);
};

// Конвертация в base64
export const arrayBufferToBase64 = (buffer) => {
    const bytes = new Uint8Array(buffer);
    return btoa(String.fromCharCode.apply(null, bytes));
};

// Конвертация из base64
export const base64ToArrayBuffer = (base64) => {
    const binary = atob(base64);
    const bytes = new Uint8Array(binary.length);
    for (let i = 0; i < binary.length; i++) {
        bytes[i] = binary.charCodeAt(i);
    }
    return bytes.buffer;
};

// Генерация ключа шифрования (256 бит)
export const generateEncryptionKey = async () => {
    try {
        const key = await crypto.subtle.generateKey(
            {
                name: "AES-GCM",
                length: 256
            },
            true, // extractable
            ["encrypt", "decrypt"]
        );
        
        // Экспортируем ключ как hex строку
        const exported = await crypto.subtle.exportKey("raw", key);
        const keyHex = arrayBufferToHex(exported);
        
        return {
            rawKey: key,
            keyHex: keyHex
        };
    } catch (error) {
        console.error("Ошибка генерации ключа:", error);
        throw error;
    }
};

// Шифрование ключа паролем
export const encryptKeyWithPassword = async (keyHex, password, salt) => {
    try {
        // 1. Получаем ключ из пароля
        const passwordKey = await deriveKeyFromPassword(password, salt);
        
        // 2. Конвертируем hex ключ в ArrayBuffer
        const keyBuffer = hexToArrayBuffer(keyHex);
        
        // 3. Генерируем IV (Initialization Vector)
        const iv = crypto.getRandomValues(new Uint8Array(12));
        
        // 4. Шифруем ключ
        const encrypted = await crypto.subtle.encrypt(
            {
                name: "AES-GCM",
                iv: iv,
                tagLength: 128
            },
            passwordKey,
            keyBuffer
        );
        
        return {
            encryptedKey: arrayBufferToBase64(encrypted),
            iv: arrayBufferToBase64(iv),
            salt: salt,
            algorithm: "AES-GCM-256-PBKDF2"
        };
    } catch (error) {
        console.error("Ошибка шифрования ключа:", error);
        throw error;
    }
};

// Получение ключа из пароля (PBKDF2)
export const deriveKeyFromPassword = async (password, salt) => {
    const passwordBuffer = new TextEncoder().encode(password);
    const saltBuffer = typeof salt === 'string' 
        ? base64ToArrayBuffer(salt) 
        : salt;
    
    // Импортируем пароль как ключ
    const passwordKey = await crypto.subtle.importKey(
        "raw",
        passwordBuffer,
        { name: "PBKDF2" },
        false,
        ["deriveKey"]
    );
    
    // Деривация ключа
    return crypto.subtle.deriveKey(
        {
            name: "PBKDF2",
            salt: saltBuffer,
            iterations: 100000, // Достаточно для безопасности
            hash: "SHA-256"
        },
        passwordKey,
        { name: "AES-GCM", length: 256 },
        false,
        ["encrypt", "decrypt"]
    );
};

// Вспомогательные функции
export const hexToArrayBuffer = (hex) => {
    const bytes = new Uint8Array(hex.length / 2);
    for (let i = 0; i < hex.length; i += 2) {
        bytes[i / 2] = parseInt(hex.substr(i, 2), 16);
    }
    return bytes.buffer;
};

export const arrayBufferToHex = (buffer) => {
    const bytes = new Uint8Array(buffer);
    return Array.from(bytes)
        .map(b => b.toString(16).padStart(2, '0'))
        .join('');
};


export const encryptKeyWithKey = async (keyHex, wrappingKeyHex) => {
    const wrappingKeyBuffer = hexToArrayBuffer(wrappingKeyHex);
    const wrappingKey = await crypto.subtle.importKey(
        "raw",
        wrappingKeyBuffer,
        { name: "AES-GCM" },
        false,
        ["encrypt"]
    );

    const iv = crypto.getRandomValues(new Uint8Array(12));
    const data = hexToArrayBuffer(keyHex);

    const encrypted = await crypto.subtle.encrypt(
        { name: "AES-GCM", iv },
        wrappingKey,
        data
    );

    return {
        encryptedKey: arrayBufferToBase64(encrypted),
        iv: arrayBufferToBase64(iv),
        algorithm: "AES-GCM-256"
    };
};

// Расшифровка ключа паролем
export const decryptKeyWithPassword = async (encryptedKeyBase64, ivBase64, password, salt) => {
    try {
        // 1️⃣ Деривируем ключ из пароля
        const passwordKey = await deriveKeyFromPassword(password, salt);

        // 2️⃣ Конвертируем данные из base64 в ArrayBuffer
        const encryptedKeyBuffer = base64ToArrayBuffer(encryptedKeyBase64);
        const ivBuffer = base64ToArrayBuffer(ivBase64);

        // 3️⃣ Расшифровка
        const decryptedBuffer = await crypto.subtle.decrypt(
            {
                name: "AES-GCM",
                iv: ivBuffer,
                tagLength: 128
            },
            passwordKey,
            encryptedKeyBuffer
        );

        // 4️⃣ Конвертируем обратно в hex
        const keyHex = arrayBufferToHex(decryptedBuffer);

        return keyHex;
    } catch (error) {
        console.error("Ошибка расшифровки ключа паролем:", error);
        throw error;
    }
};
