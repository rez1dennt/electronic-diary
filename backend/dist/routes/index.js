"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
const express_1 = require("express");
const auth_1 = __importDefault(require("./auth"));
const account_1 = __importDefault(require("./account"));
const loginAttempts_1 = __importDefault(require("./loginAttempts"));
const telegram_1 = __importDefault(require("./telegram"));
// Импортируем другие роутеры по мере создания
// import groupRoutes from './groupRoutes';
// import gradeRoutes from './gradeRoutes';
const router = (0, express_1.Router)();
// Основные маршруты
router.use('/auth', auth_1.default);
router.use('/account', account_1.default);
router.use('/attempts', loginAttempts_1.default);
router.use('/telegram', telegram_1.default);
// router.use('/groups', groupRoutes);
// router.use('/grades', gradeRoutes);
// Маршрут для проверки здоровья сервера
router.get('/health', (req, res) => {
    res.json({ status: 'OK', timestamp: new Date().toISOString() });
});
exports.default = router;
