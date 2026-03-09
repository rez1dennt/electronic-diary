"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
const express_1 = __importDefault(require("express"));
const dotenv_1 = __importDefault(require("dotenv"));
dotenv_1.default.config();
const cors_1 = __importDefault(require("cors"));
const index_1 = __importDefault(require("./routes/index"));
const cookie_parser_1 = __importDefault(require("cookie-parser"));
const logging_1 = __importDefault(require("./middleware/logging"));
const middleware_1 = require("./middleware");
(0, middleware_1.initializeMiddleware)();
const PORT = 3000;
const app = (0, express_1.default)();
// app.use(cors({
//     origin: process.env.CLIENT_URL || '*',
//     credentials: true,
// }));
app.use((0, cors_1.default)({
    origin: "*",
    credentials: true,
}));
// Middleware
app.use((0, cookie_parser_1.default)());
app.use(express_1.default.json());
app.use(logging_1.default);
// Подключаем маршруты
app.use('/api', index_1.default);
// Health check endpoint
app.get('/health', (_req, res) => {
    res.json({
        status: 'OK',
        timestamp: new Date().toISOString(),
        message: 'Сервер работает'
    });
});
// 404 handler
app.use((_req, res) => {
    res.status(404).json({
        success: false,
        message: 'Маршрут не найден'
    });
});
// Error handler
app.use((error, _req, res, _next) => {
    console.error('Ошибка сервера:', error);
    res.status(500).json({
        success: false,
        message: 'Внутренняя ошибка сервера'
    });
});
// Запуск сервера
app.listen(PORT, () => {
    console.log("STARTED");
    console.log(`🔗 Health check: http://localhost:${PORT}/health`);
    console.log(`🔐 Эндпоинты сессий:`);
    console.log(`   POST http://localhost:${PORT}/api/auth/checkSession`);
    console.log(`   POST http://localhost:${PORT}/api/auth/checkSessionCode`);
});
