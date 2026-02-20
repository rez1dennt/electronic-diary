// ===============================
// cryptoService.js
// ===============================

// ---------- BASE64 HELPERS ----------

export function arrayBufferToBase64(buffer) {
    let binary = '';
    const bytes = new Uint8Array(buffer);
    for (let i = 0; i < bytes.length; i++) {
        binary += String.fromCharCode(bytes[i]);
    }
    return btoa(binary);
}

export function base64ToArrayBuffer(base64) {
    base64 = decodeURIComponent(base64);
    base64 = base64.replace(/-/g, '+').replace(/_/g, '/');

    // Добавляем padding, если нужно
    while (base64.length % 4) {
        base64 += '=';
    }

    const binary = atob(base64);
    const bytes = new Uint8Array(binary.length);
    for (let i = 0; i < binary.length; i++) {
        bytes[i] = binary.charCodeAt(i);
    }
    return bytes.buffer;
}


export function arrayBufferToHex(buffer) {
    return Array.from(new Uint8Array(buffer))
        .map(b => b.toString(16).padStart(2, "0"))
        .join("");
}

// ---------- SALT ----------

export const generateSalt = () => {
    const salt = new Uint8Array(32); // 256 bit
    crypto.getRandomValues(salt);
    return arrayBufferToBase64(salt);
};

// ---------- PBKDF2 ----------

export const deriveKeyFromPassword = async (password, salt) => {
    const passwordBuffer = new TextEncoder().encode(password);
    const saltBuffer = typeof salt === "string"
        ? base64ToArrayBuffer(salt)
        : salt;

    const baseKey = await crypto.subtle.importKey(
        "raw",
        passwordBuffer,
        { name: "PBKDF2" },
        false,
        ["deriveKey"]
    );

    return crypto.subtle.deriveKey(
        {
            name: "PBKDF2",
            salt: saltBuffer,
            iterations: 100000,
            hash: "SHA-256"
        },
        baseKey,
        { name: "AES-GCM", length: 256 },
        false,
        ["encrypt", "decrypt"]
    );
};

// ---------- PASSWORD HASH (for server validation) ----------

export const generateHash = async (password, salt) => {
    const passwordBuffer = new TextEncoder().encode(password);
    const saltBuffer = base64ToArrayBuffer(salt);

    const key = await crypto.subtle.importKey(
        "raw",
        passwordBuffer,
        { name: "PBKDF2" },
        false,
        ["deriveBits"]
    );

    const bits = await crypto.subtle.deriveBits(
        {
            name: "PBKDF2",
            salt: saltBuffer,
            iterations: 100000,
            hash: "SHA-256"
        },
        key,
        256
    );

    return arrayBufferToHex(bits);
};

// ---------- RSA ----------

export const generateRSAKeyPair = async () => {
    return crypto.subtle.generateKey(
        {
            name: "RSA-OAEP",
            modulusLength: 2048,
            publicExponent: new Uint8Array([1, 0, 1]),
            hash: "SHA-256"
        },
        true,
        ["encrypt", "decrypt"]
    );
};

export const exportPrivateKey = async (privateKey) => {
    const exported = await crypto.subtle.exportKey("pkcs8", privateKey);
    const base64 = arrayBufferToBase64(exported);
    return `-----BEGIN PRIVATE KEY-----\n${base64}\n-----END PRIVATE KEY-----`;
};

export const exportPublicKey = async (publicKey) => {
    const exported = await crypto.subtle.exportKey("spki", publicKey);
    const base64 = arrayBufferToBase64(exported);
    return `-----BEGIN PUBLIC KEY-----\n${base64}\n-----END PUBLIC KEY-----`;
};

// ---------- PRIVATE KEY ENCRYPTION ----------

export const encryptPrivateKeyWithPassword = async (
    privateKeyPem,
    password,
    salt
) => {
    const key = await deriveKeyFromPassword(password, salt);
    const iv = crypto.getRandomValues(new Uint8Array(12));

    const data = new TextEncoder().encode(privateKeyPem);

    const encrypted = await crypto.subtle.encrypt(
        { name: "AES-GCM", iv },
        key,
        data
    );

    return {
        encryptedKey: arrayBufferToBase64(encrypted),
        iv: arrayBufferToBase64(iv),
        salt,
        algorithm: "AES-GCM-256-PBKDF2"
    };
};

export const decryptPrivateKeyWithPassword = async (
    encryptedKeyBase64,
    ivBase64,
    password,
    salt
) => {
    const key = await deriveKeyFromPassword(password, salt);

    const decrypted = await crypto.subtle.decrypt(
        {
            name: "AES-GCM",
            iv: base64ToArrayBuffer(ivBase64)
        },
        key,
        base64ToArrayBuffer(encryptedKeyBase64)
    );

    return new TextDecoder().decode(decrypted);
};

export const decryptWithPrivateKey = async (encryptedBase64, privateKeyPem) => {
    try {
        // 🔹 1. Очистка PEM
        const pem = privateKeyPem
            .replace(/-----BEGIN PRIVATE KEY-----/, "")
            .replace(/-----END PRIVATE KEY-----/, "")
            .replace(/\s+/g, "");

        // 🔹 2. PEM → ArrayBuffer
        const keyBuffer = base64ToArrayBuffer(pem);

        // 🔹 3. Импорт приватного ключа
        const privateKey = await crypto.subtle.importKey(
            "pkcs8",
            keyBuffer,
            {
                name: "RSA-OAEP",
                hash: "SHA-256",
            },
            false,
            ["decrypt"]
        );

        // 🔹 4. Расшифровка
        const decrypted = await crypto.subtle.decrypt(
            { name: "RSA-OAEP" },
            privateKey,
            base64ToArrayBuffer(encryptedBase64)
        );

        return new Uint8Array(decrypted); // бинарный ключ
    } catch (err) {
        console.error("RSA decrypt error:", err);
        return null;
    }
};

export const decryptToString = async (encryptedBase64, privateKeyPem) => {
    const data = await decryptWithPrivateKey(encryptedBase64, privateKeyPem);
    if (!data) return null;
    return new TextDecoder().decode(data);
};



// ---------- AES-GCM DECRYPT WITH GROUP KEY ----------

export const decryptWithGroupKey = async (
    encryptedBase64,
    ivBase64,
    groupKeyBytes // Uint8Array
) => {
    try {
        const encryptedBuffer = base64ToArrayBuffer(encryptedBase64);
        const ivBuffer = base64ToArrayBuffer(ivBase64);

        // 🔹 импорт ключа
        const key = await crypto.subtle.importKey(
            "raw",
            groupKeyBytes,
            { name: "AES-GCM" },
            false,
            ["decrypt"]
        );

        // 🔹 WebCrypto ожидает encrypted + tag вместе (как у тебя)
        const decrypted = await crypto.subtle.decrypt(
            {
                name: "AES-GCM",
                iv: ivBuffer,
                tagLength: 128, // 16 байт
            },
            key,
            encryptedBuffer
        );

        return new Uint8Array(decrypted);
    } catch (err) {
        console.error("AES decrypt error:", err);
        return null;
    }
};
