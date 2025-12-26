import express, { Express, Request, Response } from 'express';
import dotenv from 'dotenv';
dotenv.config();

import cors from 'cors';
import router from './routes/index';
import cookieParser from 'cookie-parser';
import { telegramBot } from "./bots/telegram/bot";
import requestLogger from './middleware/logging';
import { initializeMiddleware } from './middleware';


initializeMiddleware()

const WEBHOOK_URL = process.env.API_URL;

const app: Express = express();
const PORT = process.env.PORT || 3000;

// CORS с динамическим origin
const corsOptions = {
    origin: function (origin: string | undefined, callback: (err: Error | null, allow?: boolean) => void) {
        callback(null, true);
    },
    optionsSuccessStatus: 200,
    allowedHeaders: ['Content-Type', 'Authorization'],
};

app.use(cors(corsOptions));

// Middleware
app.use(cookieParser());
app.use(express.json());

app.use(requestLogger);


// Подключаем маршруты
app.use('/api', router);

// Health check endpoint
app.get('/health', (req: Request, res: Response) => {
    res.json({
        status: 'OK',
        timestamp: new Date().toISOString(),
        message: 'Сервер работает'
    });
});

// 404 handler
app.use((req: Request, res: Response) => {
    res.status(404).json({
        success: false,
        message: 'Маршрут не найден'
    });
});

// Error handler
app.use((error: Error, req: Request, res: Response, next: Function) => {
    console.error('Ошибка сервера:', error);
    res.status(500).json({
        success: false,
        message: 'Внутренняя ошибка сервера'
    });
});

if (!WEBHOOK_URL) {
    throw new Error("WEBHOOK_URL is not set");
}

(async () => {
    await telegramBot.init();

    await telegramBot.api.setWebhook(
        `${WEBHOOK_URL}/telegram/webhook`
    );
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