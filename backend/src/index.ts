// ============================================
// ГЛАВНЫЙ ФАЙЛ СЕРВЕРА
// Полная интеграция системы аутентификации
// ============================================

import express, { Express, Request, Response, NextFunction } from 'express';
import cors from 'cors';
import helmet from 'helmet';
import morgan from 'morgan';
import Database from 'better-sqlite3';
import path from 'path';
import dotenv from 'dotenv';
import router from "./routes";

// Загружаем переменные окружения
dotenv.config();

// Импортируем наши модули
import { createAuthRoutes } from './routes/auth';
import { AuthMiddleware } from './middleware/auth';
import { createGroupRoutes } from './controllers/groupController';

// ============================================
// КОНФИГУРАЦИЯ
// ============================================

const PORT = process.env.PORT || 3000;
const DATABASE_PATH = process.env.DATABASE_PATH || './database.db';
const CORS_ORIGINS = process.env.CORS_ORIGINS?.split(',') || ['http://localhost:3000'];
const SESSION_CLEANUP_INTERVAL = parseInt(process.env.SESSION_CLEANUP_INTERVAL || '3600000');

// ============================================
// ИНИЦИАЛИЗАЦИЯ БАЗЫ ДАННЫХ
// ============================================

console.log('🗄️  Initializing database...');
const db = new Database(DATABASE_PATH);

// Включаем поддержку foreign keys
db.pragma('foreign_keys = ON');

// Проверяем, что таблицы существуют
try {
	db.prepare('SELECT 1 FROM accounts LIMIT 1').get();
	console.log('✅ Database tables found');
} catch (error) {
	console.error('❌ Database tables not found. Please run schema initialization:');
	console.error('   node src/db/init.js');
	process.exit(1);
}

// ============================================
// СОЗДАНИЕ ПРИЛОЖЕНИЯ EXPRESS
// ============================================

const app: Express = express();

// ============================================
// MIDDLEWARE
// ============================================


console.log('🔍 Checking registered routes...');




// Безопасность
app.use(helmet({
	contentSecurityPolicy: false, // Отключаем для разработки
}));

// CORS
app.use(cors({
	origin: (origin, callback) => {
		// Разрешаем запросы без origin (например, мобильные приложения)
		if (!origin) return callback(null, true);
		
		if (CORS_ORIGINS.includes(origin)) {
			callback(null, true);
		} else {
			callback(new Error('Not allowed by CORS'));
		}
	},
	credentials: true,
}));

// Парсинг body
app.use(express.json({ limit: '10mb' }));
app.use(express.urlencoded({ extended: true, limit: '10mb' }));

// Логирование HTTP запросов
if (process.env.LOG_HTTP_REQUESTS === 'true') {
	app.use(morgan('combined'));
}

// Статические файлы (если frontend билд находится в public)
app.use(express.static(path.join(__dirname, '../../public')));

// ============================================
// ИНИЦИАЛИЗАЦИЯ MIDDLEWARE АУТЕНТИФИКАЦИИ
// ============================================

const authMiddleware = new AuthMiddleware(db);

// Периодическая очистка истёкших сессий
setInterval(() => {
	authMiddleware.cleanupExpiredSessions();
}, SESSION_CLEANUP_INTERVAL);

console.log(`🧹 Session cleanup scheduled every ${SESSION_CLEANUP_INTERVAL / 1000}s`);




app.use((req, res, next) => {
	console.log(`${new Date().toISOString()} ${req.method} ${req.url}`);
	
	if (req.method === 'POST' && req.url.includes('/oauth/telegram/callback')) {
		console.log('Telegram callback body:', req.body);
	}
	
	next();
});

// Или добавь глобальный обработчик ошибок:
process.on('uncaughtException', (error) => {
	console.error('💥 UNCAUGHT EXCEPTION:', error);
	console.error('Stack:', error.stack);
});


// ============================================
// API МАРШРУТЫ
// ============================================




// Health check
app.get('/api/health', (req: Request, res: Response) => {
	res.json({
		status: 'ok',
		timestamp: new Date().toISOString(),
		uptime: process.uptime(),
	});
});

// Аутентификация (публичные маршруты)
app.use('/api/auth', createAuthRoutes(db));


// Группы (защищённые маршруты)
app.use('/api/groups', authMiddleware.authenticate, createGroupRoutes(db));

// Другие защищённые маршруты можно добавить аналогично:
// app.use('/api/students', authMiddleware.authenticate, createStudentRoutes(db));
// app.use('/api/grades', authMiddleware.authenticate, createGradeRoutes(db));

// ============================================
// ОБРАБОТКА ОШИБОК
// ============================================

// 404 для API
app.use('/api/*', (req: Request, res: Response) => {
	res.status(404).json({
		success: false,
		error: 'API endpoint not found',
	});
});

// Общий обработчик ошибок
app.use((err: Error, req: Request, res: Response, next: NextFunction) => {
	console.error('Error:', err);
	
	// CORS ошибка
	if (err.message === 'Not allowed by CORS') {
		return res.status(403).json({
			success: false,
			error: 'CORS error: Origin not allowed',
		});
	}
	
	// Общая ошибка
	res.status(500).json({
		success: false,
		error: process.env.NODE_ENV === 'production'
			? 'Internal server error'
			: err.message,
	});
});

// Для всех остальных маршрутов отдаём React приложение (SPA)
app.get('*', (req: Request, res: Response) => {
	res.sendFile(path.join(__dirname, '../../public/index.html'));
});

// ============================================
// ЗАПУСК СЕРВЕРА
// ============================================

app.listen(PORT, () => {
	console.log('');
	console.log('🚀 Server started successfully!');
	console.log('');
	console.log(`📍 Server URL: http://localhost:${PORT}`);
	console.log(`🗄️  Database: ${DATABASE_PATH}`);
	console.log(`🌐 Environment: ${process.env.NODE_ENV || 'development'}`);
	console.log('');
	console.log('📋 Available endpoints:');
	console.log('   GET  /api/health                    - Health check');
	console.log('   POST /api/auth/check-username       - Check username availability');
	console.log('   POST /api/auth/register/oauth       - Register with OAuth');
	console.log('   POST /api/auth/login/password       - Login with password');
	console.log('   POST /api/auth/login/confirm        - Confirm password login');
	console.log('   POST /api/auth/logout               - Logout (protected)');
	console.log('   GET  /api/auth/session              - Get current session (protected)');
	console.log('   GET  /api/auth/sessions             - Get session history (protected)');
	console.log('   POST /api/auth/link-provider        - Link OAuth provider (protected)');
	console.log('   GET  /api/auth/providers            - Get linked providers (protected)');
	console.log('   POST /api/groups                    - Create group (protected)');
	console.log('   GET  /api/groups                    - Get all groups (protected)');
	console.log('   GET  /api/groups/:uid               - Get group details (protected)');
	console.log('');
	console.log('🔐 OAuth providers configured:');
	if (process.env.TELEGRAM_BOT_TOKEN) {
		console.log('   ✅ Telegram');
	} else {
		console.log('   ❌ Telegram (token not configured)');
	}
	if (process.env.VK_CLIENT_ID) {
		console.log('   ✅ VK');
	} else {
		console.log('   ❌ VK (credentials not configured)');
	}
	if (process.env.GOOGLE_CLIENT_ID) {
		console.log('   ✅ Google');
	} else {
		console.log('   ❌ Google (credentials not configured)');
	}
	console.log('');
});

// ============================================
// GRACEFUL SHUTDOWN
// ============================================

process.on('SIGTERM', () => {
	console.log('SIGTERM signal received: closing HTTP server');
	db.close();
	process.exit(0);
});

process.on('SIGINT', () => {
	console.log('SIGINT signal received: closing HTTP server');
	db.close();
	process.exit(0);
});

// ============================================
// ОБРАБОТКА НЕОБРАБОТАННЫХ ИСКЛЮЧЕНИЙ
// ============================================

process.on('unhandledRejection', (reason, promise) => {
	console.error('Unhandled Rejection at:', promise, 'reason:', reason);
});

process.on('uncaughtException', (error) => {
	console.error('Uncaught Exception:', error);
	// В продакшене лучше перезапустить процесс
	if (process.env.NODE_ENV === 'production') {
		db.close();
		process.exit(1);
	}
});

// Экспорт для тестов
export { app, db };