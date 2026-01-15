"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.generateUUID = generateUUID;
exports.generateGroupKey = generateGroupKey;
exports.encryptWithServerKey = encryptWithServerKey;
exports.encryptWithPublicKey = encryptWithPublicKey;
exports.encryptWithGroupKey = encryptWithGroupKey;
exports.decryptWithServerKey = decryptWithServerKey;
exports.decryptWithPrivateKey = decryptWithPrivateKey;
exports.decryptWithGroupKey = decryptWithGroupKey;
exports.encryptWithServerKeyBase64 = encryptWithServerKeyBase64;
exports.decryptWithServerKeyBase64 = decryptWithServerKeyBase64;
exports.encryptWithGroupKeyBase64 = encryptWithGroupKeyBase64;
exports.decryptWithGroupKeyBase64 = decryptWithGroupKeyBase64;
exports.getGroupKeyFromServerEncrypted = getGroupKeyFromServerEncrypted;
const crypto_1 = __importDefault(require("crypto"));
const SERVER_KEY = Buffer.from(process.env.SERVER_KEY, 'hex');
if (SERVER_KEY.length !== 32) {
    throw new Error('SERVER_KEY must be 32 bytes');
}
function generateUUID() {
    return crypto_1.default.randomUUID();
}
// Функции шифрования (из вашего кода)
function generateGroupKey() {
    return crypto_1.default.randomBytes(32); // 256-bit ключ
}
function encryptWithServerKey(data) {
    const iv = crypto_1.default.randomBytes(12);
    const cipher = crypto_1.default.createCipheriv('aes-256-gcm', SERVER_KEY, iv);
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
function encryptWithPublicKey(data, publicKey) {
    try {
        const encrypted = crypto_1.default.publicEncrypt({
            key: publicKey,
            padding: crypto_1.default.constants.RSA_PKCS1_OAEP_PADDING,
            oaepHash: 'sha256'
        }, data);
        return encrypted;
    }
    catch (error) {
        console.error('Error encrypting with public key:', error);
        throw error;
    }
}
function encryptWithGroupKey(data, groupKey) {
    const iv = crypto_1.default.randomBytes(16);
    const cipher = crypto_1.default.createCipheriv('aes-256-gcm', groupKey, iv);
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
function decryptWithServerKey(encryptedData, iv) {
    try {
        // Разделяем данные и authTag (последние 16 байт)
        const encrypted = encryptedData.slice(0, -16);
        const authTag = encryptedData.slice(-16);
        const decipher = crypto_1.default.createDecipheriv('aes-256-gcm', SERVER_KEY, iv);
        decipher.setAuthTag(authTag);
        const decrypted = Buffer.concat([
            decipher.update(encrypted),
            decipher.final()
        ]);
        return decrypted;
    }
    catch (error) {
        console.error('Error decrypting with server key:', error);
        throw new Error('Decryption failed: ' + error);
    }
}
function decryptWithPrivateKey(encryptedData, privateKey) {
    try {
        const decrypted = crypto_1.default.privateDecrypt({
            key: privateKey,
            padding: crypto_1.default.constants.RSA_PKCS1_OAEP_PADDING,
            oaepHash: 'sha256'
        }, encryptedData);
        return decrypted;
    }
    catch (error) {
        console.error('Error decrypting with private key:', error);
        throw new Error('Decryption failed: ' + error);
    }
}
function decryptWithGroupKey(encryptedData, iv, groupKey) {
    try {
        // Разделяем данные и authTag (последние 16 байт)
        const encrypted = encryptedData.slice(0, -16);
        const authTag = encryptedData.slice(-16);
        const decipher = crypto_1.default.createDecipheriv('aes-256-gcm', groupKey, iv);
        decipher.setAuthTag(authTag);
        const decrypted = Buffer.concat([
            decipher.update(encrypted),
            decipher.final()
        ]);
        return decrypted;
    }
    catch (error) {
        console.error('Error decrypting with group key:', error);
        throw new Error('Decryption failed: ' + error);
    }
}
// Вспомогательные функции для работы с base64 (часто используются в БД)
function encryptWithServerKeyBase64(data) {
    const result = encryptWithServerKey(data);
    return {
        encrypted: result.encrypted.toString('base64'),
        iv: result.iv.toString('base64')
    };
}
function decryptWithServerKeyBase64(encryptedBase64, ivBase64) {
    const encryptedData = Buffer.from(encryptedBase64, 'base64');
    const iv = Buffer.from(ivBase64, 'base64');
    return decryptWithServerKey(encryptedData, iv);
}
function encryptWithGroupKeyBase64(data, groupKey) {
    const result = encryptWithGroupKey(data, groupKey);
    return {
        encrypted: result.encrypted.toString('base64'),
        iv: result.iv.toString('base64')
    };
}
function decryptWithGroupKeyBase64(encryptedBase64, ivBase64, groupKey) {
    const encryptedData = Buffer.from(encryptedBase64, 'base64');
    const iv = Buffer.from(ivBase64, 'base64');
    return decryptWithGroupKey(encryptedData, iv, groupKey);
}
// Функция для получения чистого ключа из зашифрованного серверным ключом
function getGroupKeyFromServerEncrypted(encryptedGroupKeyBase64, ivBase64) {
    return decryptWithServerKeyBase64(encryptedGroupKeyBase64, ivBase64);
}
