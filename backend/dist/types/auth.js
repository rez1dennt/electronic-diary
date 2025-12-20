"use strict";
// ============================================
// ТИПЫ ДЛЯ СИСТЕМЫ АУТЕНТИФИКАЦИИ
// ============================================
Object.defineProperty(exports, "__esModule", { value: true });
exports.AuthError = exports.AuthErrorCode = void 0;
// 11. ОШИБКИ АУТЕНТИФИКАЦИИ
var AuthErrorCode;
(function (AuthErrorCode) {
    AuthErrorCode["INVALID_CREDENTIALS"] = "INVALID_CREDENTIALS";
    AuthErrorCode["ACCOUNT_NOT_FOUND"] = "ACCOUNT_NOT_FOUND";
    AuthErrorCode["USERNAME_TAKEN"] = "USERNAME_TAKEN";
    AuthErrorCode["PROVIDER_ALREADY_LINKED"] = "PROVIDER_ALREADY_LINKED";
    AuthErrorCode["MAX_PROVIDERS_REACHED"] = "MAX_PROVIDERS_REACHED";
    AuthErrorCode["PROVIDER_USER_TAKEN"] = "PROVIDER_USER_TAKEN";
    AuthErrorCode["SESSION_EXPIRED"] = "SESSION_EXPIRED";
    AuthErrorCode["INVALID_TOKEN"] = "INVALID_TOKEN";
    AuthErrorCode["ACCOUNT_DISABLED"] = "ACCOUNT_DISABLED";
    AuthErrorCode["OAUTH_ERROR"] = "OAUTH_ERROR";
    AuthErrorCode["VALIDATION_ERROR"] = "VALIDATION_ERROR";
})(AuthErrorCode || (exports.AuthErrorCode = AuthErrorCode = {}));
class AuthError extends Error {
    constructor(code, message, statusCode = 400) {
        super(message);
        this.code = code;
        this.statusCode = statusCode;
        this.name = 'AuthError';
    }
}
exports.AuthError = AuthError;
