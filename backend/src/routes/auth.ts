// ============================================
// МАРШРУТЫ АУТЕНТИФИКАЦИИ
// ============================================

import express, { Router } from 'express';
import { Database } from 'better-sqlite3';
import { AuthController } from '../controllers/authController';
import { AuthMiddleware } from '../middleware/auth';

export function createAuthRoutes(db: Database): Router {
	const router = express.Router();
	const authController = new AuthController(db);
	const authMiddleware = new AuthMiddleware(db);
	
	// ============================================
	// ПУБЛИЧНЫЕ МАРШРУТЫ (без аутентификации)
	// ============================================
	
	// Проверка доступности никнейма
	router.post('/check-username', (req, res) =>
		authController.checkUsername(req, res)
	);
	
	// OAuth: начало flow
	router.get('/oauth/:platform/start', (req, res) =>
		authController.startOAuth(req, res)
	);
	
	// OAuth: callback от провайдера
	router.get('/oauth/:platform/callback', (req, res) =>
		authController.oauthCallback(req, res)
	);
	
	// OAuth: callback для Telegram (POST)
	router.post('/oauth/telegram/callback', (req, res) =>
		authController.oauthCallback(req, res)
	);
	
	// Регистрация после OAuth
	router.post('/register/oauth', (req, res) =>
		authController.registerWithOAuth(req, res)
	);
	
	// Вход по паролю (получение зашифрованных данных)
	router.post('/login/password', (req, res) =>
		authController.loginWithPassword(req, res)
	);
	
	// Подтверждение входа (после расшифровки на клиенте)
	router.post('/login/confirm', (req, res) =>
		authController.confirmLogin(req, res)
	);
	
	// ============================================
	// ЗАЩИЩЁННЫЕ МАРШРУТЫ (требуют аутентификации)
	// ============================================
	
	// Выход из системы
	router.post('/logout', authMiddleware.authenticate, (req, res) =>
		authController.logout(req, res)
	);
	
	// Получить текущую сессию
	router.get('/session', authMiddleware.authenticate, (req, res) =>
		authController.getCurrentSession(req, res)
	);
	
	// Получить историю сессий
	router.get('/sessions', authMiddleware.authenticate, (req, res) =>
		authController.getSessionHistory(req, res)
	);
	
	// Привязать новый OAuth провайдер
	router.post('/link-provider', authMiddleware.authenticate, (req, res) =>
		authController.linkProvider(req, res)
	);
	
	// Отвязать OAuth провайдер
	router.delete('/provider/:platform', authMiddleware.authenticate, (req, res) =>
		authController.unlinkProvider(req, res)
	);
	
	// Получить список привязанных провайдеров
	router.get('/providers', authMiddleware.authenticate, (req, res) =>
		authController.getProviders(req, res)
	);
	
	return router;
}

// ============================================
// ПРИМЕР ИСПОЛЬЗОВАНИЯ В ГЛАВНОМ ФАЙЛЕ СЕРВЕРА
// ============================================

/*
// backend/src/index.ts

import express from 'express';
import Database from 'better-sqlite3';
import { createAuthRoutes } from './routes/auth';
import { AuthMiddleware } from './middleware/auth';

const app = express();
const db = new Database('database.db');

// Middleware
app.use(express.json());
app.use(express.urlencoded({ extended: true }));

// Создаём middleware
const authMiddleware = new AuthMiddleware(db);

// Периодическая очистка истёкших сессий (каждый час)
setInterval(() => {
    authMiddleware.cleanupExpiredSessions();
}, 60 * 60 * 1000);

// Подключаем маршруты аутентификации
app.use('/api/auth', createAuthRoutes(db));

// Защищённые маршруты других модулей
app.use('/api/groups', authMiddleware.authenticate, createGroupRoutes(db));

app.listen(3000, () => {
    console.log('Server running on port 3000');
});
*/