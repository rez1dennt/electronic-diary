import express from 'express';
import cors from 'cors';
import routes from './routes/index';
import { initDatabase } from './db/sqlite';

const app = express();
const PORT = process.env.PORT || 3001;

// Middleware
app.use(cors({
    origin: process.env.NODE_ENV === 'production' 
        ? process.env.FRONTEND_URL 
        : ['http://localhost:3000', 'http://localhost:5173', 'http://127.0.0.1:5173', 'http://localhost:5174','http://localhost:5175', 'http://localhost:5176', 'http://localhost:5177'],
    credentials: true
}));
app.use(express.json()); // Парсинг JSON
app.use(express.urlencoded({ extended: true }));

app.use((req, res, next) => {
    console.log('=== ВХОДЯЩИЙ ЗАПРОС ===');
    console.log(`Метод: ${req.method}`);
    console.log(`URL: ${req.url}`);
    console.log(`Headers:`, req.headers);
    console.log(`Time: `, Date.now());
    console.log(`Body:`, req.body);
    console.log('Body type:', typeof req.body);
    console.log(`Query:`, req.query);
    
    
    console.log('======================');
    next();
});

// Инициализация базы данных
initDatabase();

// Маршруты
app.use('/api', routes);

// Обработка 404
app.use('*', (req, res) => {
    res.status(404).json({ error: 'Маршрут не найден' });
});

// Глобальная обработка ошибок
app.use((error: any, req: express.Request, res: express.Response, next: express.NextFunction) => {
    console.error('Глобальная ошибка:', error);
    res.status(500).json({ 
        error: 'Внутренняя ошибка сервера',
        message: process.env.NODE_ENV === 'development' ? error.message : undefined
    });
});

// Запуск сервера
app.listen(PORT, () => {
    console.log(`🚀 Сервер запущен на http://localhost:${PORT}`);
    console.log(`📁 API доступно по http://localhost:${PORT}/api`);
});