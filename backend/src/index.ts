import express, { Express, NextFunction, Request, Response } from 'express';
import dotenv from 'dotenv';
dotenv.config();

import cors from 'cors';
import router from './routes/index';
import cookieParser from 'cookie-parser';
import requestLogger from './middleware/logging';
import { initializeMiddleware } from './middleware';


initializeMiddleware()

const PORT = 3000;

const app: Express = express();

// app.use(cors({
//     origin: process.env.CLIENT_URL || '*',
//     credentials: true,
// }));


app.use(
    cors({
    origin: "*",
    credentials: true,
    }),
);

// Middleware
app.use(cookieParser());
app.use(express.json());

app.use(requestLogger);


// Подключаем маршруты
app.use('/api', router);

// Health check endpoint
app.get('/health', (_req: Request, res: Response) => {
    res.json({
        status: 'OK',
        timestamp: new Date().toISOString(),
        message: 'Сервер работает'
    });
});

// 404 handler
app.use((_req: Request, res: Response) => {
    res.status(404).json({
        success: false,
        message: 'Маршрут не найден'
    });
});

// Error handler
app.use((error: Error, _req: Request, res: Response, _next: NextFunction) => {
    console.error('Ошибка сервера:', error);
    res.status(500).json({
        success: false,
        message: 'Внутренняя ошибка сервера'
    });
});


// Запуск сервера
app.listen(PORT, () => {
    console.log("STARTED")
    console.log(`🔗 Health check: http://localhost:${PORT}/health`);
    console.log(`🔐 Эндпоинты сессий:`);
    console.log(`   POST http://localhost:${PORT}/api/auth/checkSession`);
    console.log(`   POST http://localhost:${PORT}/api/auth/checkSessionCode`);
});
