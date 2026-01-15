"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.getAuthMiddleware = exports.initializeMiddleware = void 0;
// middleware/index.ts
const sessionMiddleware_1 = require("./sessionMiddleware");
let authMiddleware = null;
const initializeMiddleware = () => {
    if (!authMiddleware) {
        authMiddleware = (0, sessionMiddleware_1.createAuthMiddleware)();
    }
};
exports.initializeMiddleware = initializeMiddleware;
const getAuthMiddleware = () => {
    if (!authMiddleware) {
        // Автоматически инициализируем, если забыли вызвать initializeMiddleware
        console.warn('Middleware was not initialized. Auto-initializing...');
        (0, exports.initializeMiddleware)();
    }
    if (!authMiddleware) {
        throw new Error('Failed to initialize middleware');
    }
    return authMiddleware;
};
exports.getAuthMiddleware = getAuthMiddleware;
