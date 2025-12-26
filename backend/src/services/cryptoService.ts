import crypto from 'crypto';

const SERVER_KEY = Buffer.from(
    process.env.SERVER_KEY!,
    'hex'
);

if (SERVER_KEY.length !== 32) {
    throw new Error('SERVER_KEY must be 32 bytes');
}
export function generateUUID(): string {
    return crypto.randomUUID()
}
// Функции шифрования (из вашего кода)
export function generateGroupKey(): Buffer {
    return crypto.randomBytes(32); // 256-bit ключ
}

export function encryptWithServerKey(data: Buffer): { encrypted: Buffer; iv: Buffer } {
    const iv = crypto.randomBytes(12);
    const cipher = crypto.createCipheriv('aes-256-gcm', SERVER_KEY, iv);
    const encrypted = Buffer.concat([
        cipher.update(data),
        cipher.final()
    ]);
    const authTag = cipher.getAuthTag();
    return {
        encrypted: Buffer.concat([encrypted, authTag]),
        iv
    };
}

export function encryptWithPublicKey(data: Buffer, publicKey: string): Buffer {
    try {
        const encrypted = crypto.publicEncrypt(
            {
                key: publicKey,
                padding: crypto.constants.RSA_PKCS1_OAEP_PADDING,
                oaepHash: 'sha256'
            },
            data
        );
        return encrypted;
    } catch (error) {
        console.error('Error encrypting with public key:', error);
        throw error;
    }
}

export function encryptWithGroupKey(data: Buffer, groupKey: Buffer): { encrypted: Buffer; iv: Buffer } {
    const iv = crypto.randomBytes(16);
    const cipher = crypto.createCipheriv('aes-256-gcm', groupKey, iv);
    const encrypted = Buffer.concat([
        cipher.update(data),
        cipher.final()
    ]);
    const authTag = cipher.getAuthTag();
    return {
        encrypted: Buffer.concat([encrypted, authTag]),
        iv
    };
}

// Функции дешифрования
export function decryptWithServerKey(encryptedData: Buffer, iv: Buffer): Buffer {
    try {
        // Разделяем данные и authTag (последние 16 байт)
        const encrypted = encryptedData.slice(0, -16);
        const authTag = encryptedData.slice(-16);

        const decipher = crypto.createDecipheriv('aes-256-gcm', SERVER_KEY, iv);
        decipher.setAuthTag(authTag);

        const decrypted = Buffer.concat([
            decipher.update(encrypted),
            decipher.final()
        ]);

        return decrypted;
    } catch (error) {
        console.error('Error decrypting with server key:', error);
        throw new Error('Decryption failed: ' + error);
    }
}

export function decryptWithPrivateKey(encryptedData: Buffer, privateKey: string): Buffer {
    try {
        const decrypted = crypto.privateDecrypt(
            {
                key: privateKey,
                padding: crypto.constants.RSA_PKCS1_OAEP_PADDING,
                oaepHash: 'sha256'
            },
            encryptedData
        );
        return decrypted;
    } catch (error) {
        console.error('Error decrypting with private key:', error);
        throw new Error('Decryption failed: ' + error);
    }
}

export function decryptWithGroupKey(encryptedData: Buffer, iv: Buffer, groupKey: Buffer): Buffer {
    try {
        // Разделяем данные и authTag (последние 16 байт)
        const encrypted = encryptedData.slice(0, -16);
        const authTag = encryptedData.slice(-16);

        const decipher = crypto.createDecipheriv('aes-256-gcm', groupKey, iv);
        decipher.setAuthTag(authTag);

        const decrypted = Buffer.concat([
            decipher.update(encrypted),
            decipher.final()
        ]);

        return decrypted;
    } catch (error) {
        console.error('Error decrypting with group key:', error);
        throw new Error('Decryption failed: ' + error);
    }
}

// Вспомогательные функции для работы с base64 (часто используются в БД)
export function encryptWithServerKeyBase64(data: Buffer): { encrypted: string; iv: string } {
    const result = encryptWithServerKey(data);
    return {
        encrypted: result.encrypted.toString('base64'),
        iv: result.iv.toString('base64')
    };
}

export function decryptWithServerKeyBase64(encryptedBase64: string, ivBase64: string): Buffer {
    const encryptedData = Buffer.from(encryptedBase64, 'base64');
    const iv = Buffer.from(ivBase64, 'base64');
    return decryptWithServerKey(encryptedData, iv);
}

export function encryptWithGroupKeyBase64(data: Buffer, groupKey: Buffer): { encrypted: string; iv: string } {
    const result = encryptWithGroupKey(data, groupKey);
    return {
        encrypted: result.encrypted.toString('base64'),
        iv: result.iv.toString('base64')
    };
}

export function decryptWithGroupKeyBase64(encryptedBase64: string, ivBase64: string, groupKey: Buffer): Buffer {
    const encryptedData = Buffer.from(encryptedBase64, 'base64');
    const iv = Buffer.from(ivBase64, 'base64');
    return decryptWithGroupKey(encryptedData, iv, groupKey);
}

// Функция для получения чистого ключа из зашифрованного серверным ключом
export function getGroupKeyFromServerEncrypted(
    encryptedGroupKeyBase64: string,
    ivBase64: string
): Buffer {
    return decryptWithServerKeyBase64(encryptedGroupKeyBase64, ivBase64);
}

// Типы для удобства
export interface EncryptedData {
    encrypted: Buffer;
    iv: Buffer;
}

export interface EncryptedDataBase64 {
    encrypted: string;
    iv: string;
}