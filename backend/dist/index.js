"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
const express_1 = __importDefault(require("express"));
const cors_1 = __importDefault(require("cors"));
const index_1 = __importDefault(require("./routes/index"));
const app = (0, express_1.default)();
const PORT = process.env.PORT || 3000;
// Middleware
app.use((0, cors_1.default)());
app.use(express_1.default.json());
// Подключаем маршруты
app.use('/api', index_1.default);
// Health check endpoint
app.get('/health', (req, res) => {
    res.json({
        status: 'OK',
        timestamp: new Date().toISOString(),
        message: 'Сервер работает'
    });
});
// 404 handler
app.use((req, res) => {
    res.status(404).json({
        success: false,
        message: 'Маршрут не найден'
    });
});
// Error handler
app.use((error, req, res, next) => {
    console.error('Ошибка сервера:', error);
    res.status(500).json({
        success: false,
        message: 'Внутренняя ошибка сервера'
    });
});
const bot_1 = require("./bots/telegram/bot");
const WEBHOOK_URL = "https://dolores-subtransparent-unrobustly.ngrok-free.dev";
if (!WEBHOOK_URL) {
    throw new Error("WEBHOOK_URL is not set");
}
(async () => {
    await bot_1.telegramBot.init();
    await bot_1.telegramBot.api.setWebhook(`${WEBHOOK_URL}/api/telegram/webhook`);
    console.log("🤖 Telegram webhook установлен");
})();
// Запуск сервера
app.listen(PORT, () => {
    console.log(`🚀 Сервер запущен на порту ${PORT}`);
    console.log(`🔗 Health check: http://localhost:${PORT}/health`);
    console.log(`🔐 Эндпоинты сессий:`);
    console.log(`   POST http://localhost:${PORT}/api/auth/checkSession`);
    console.log(`   POST http://localhost:${PORT}/api/auth/checkSessionCode`);
});
