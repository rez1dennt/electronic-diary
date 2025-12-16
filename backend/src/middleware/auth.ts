// ============================================
// MIDDLEWARE ДЛЯ ПРОВЕРКИ АУТЕНТИФИКАЦИИ
// ============================================

import { Request, Response, NextFunction } from 'express';
import { Database } from 'better-sqlite3';
import { Session, Account } from '../types/auth';
import { extractTokenFromHeader, isSessionExpired } from '../utils/auth';

// Расширяем тип Request для хранения данных аутентификации
declare global {
	namespace Express {
		interface Request {
			auth?: {
				session: Session;
				account: Account;
			};
		}
	}
}

export class AuthMiddleware {
	private db: Database;
	
	constructor(db: Database) {
		this.db = db;
	}
	
	// ============================================
	// 1. ОСНОВНАЯ ПРОВЕРКА АУТЕНТИФИКАЦИИ
	// ============================================
	authenticate = async (req: Request, res: Response, next: NextFunction) => {
		try {
			const authHeader = req.headers.authorization;
			const token = extractTokenFromHeader(authHeader);
			
			if (!token) {
				return res.status(401).json({
					success: false,
					error: 'Токен не предоставлен',
					code: 'NO_TOKEN',
				});
			}
			
			// Находим активную сессию
			const session = this.db
				.prepare('SELECT * FROM sessions WHERE token = ? AND is_active = 1')
				.get(token) as Session | undefined;
			
			if (!session) {
				return res.status(401).json({
					success: false,
					error: 'Неверный токен',
					code: 'INVALID_TOKEN',
				});
			}
			
			// Проверяем истечение сессии
			if (isSessionExpired(session.expires_at)) {
				// Деактивируем истёкшую сессию
				this.db
					.prepare('UPDATE sessions SET is_active = 0 WHERE id = ?')
					.run(session.id);
				
				return res.status(401).json({
					success: false,
					error: 'Сессия истекла',
					code: 'SESSION_EXPIRED',
				});
			}
			
			// Находим аккаунт
			const account = this.db
				.prepare('SELECT * FROM accounts WHERE id = ?')
				.get(session.account_id) as Account | undefined;
			
			if (!account) {
				return res.status(404).json({
					success: false,
					error: 'Аккаунт не найден',
					code: 'ACCOUNT_NOT_FOUND',
				});
			}
			
			// Проверяем, активен ли аккаунт
			if (!account.is_active) {
				return res.status(403).json({
					success: false,
					error: 'Аккаунт отключён',
					code: 'ACCOUNT_DISABLED',
				});
			}
			
			// Обновляем время последней активности
			this.db
				.prepare('UPDATE sessions SET last_activity = CURRENT_TIMESTAMP WHERE id = ?')
				.run(session.id);
			
			// Сохраняем данные аутентификации в req
			req.auth = {
				session,
				account,
			};
			
			next();
		} catch (error) {
			console.error('Authentication error:', error);
			return res.status(500).json({
				success: false,
				error: 'Ошибка аутентификации',
				code: 'AUTH_ERROR',
			});
		}
	};
	
	// ============================================
	// 2. ОПЦИОНАЛЬНАЯ АУТЕНТИФИКАЦИЯ
	// ============================================
	// Не требует токен, но если он есть - проверяет
	optionalAuth = async (req: Request, res: Response, next: NextFunction) => {
		try {
			const authHeader = req.headers.authorization;
			const token = extractTokenFromHeader(authHeader);
			
			if (!token) {
				// Токена нет - продолжаем без аутентификации
				next();
				return;
			}
			
			// Токен есть - проверяем как обычно
			const session = this.db
				.prepare('SELECT * FROM sessions WHERE token = ? AND is_active = 1')
				.get(token) as Session | undefined;
			
			if (session && !isSessionExpired(session.expires_at)) {
				const account = this.db
					.prepare('SELECT * FROM accounts WHERE id = ? AND is_active = 1')
					.get(session.account_id) as Account | undefined;
				
				if (account) {
					req.auth = { session, account };
					
					// Обновляем активность
					this.db
						.prepare('UPDATE sessions SET last_activity = CURRENT_TIMESTAMP WHERE id = ?')
						.run(session.id);
				}
			}
			
			next();
		} catch (error) {
			console.error('Optional auth error:', error);
			// Не блокируем запрос при ошибке
			next();
		}
	};
	
	// ============================================
	// 3. ПРОВЕРКА ВЛАДЕЛЬЦА РЕСУРСА
	// ============================================
	// Проверяет, что авторизованный пользователь является владельцем ресурса
	checkResourceOwner = (
		getResourceOwnerId: (req: Request) => Promise<number | null>
	) => {
		return async (req: Request, res: Response, next: NextFunction) => {
			try {
				if (!req.auth) {
					return res.status(401).json({
						success: false,
						error: 'Требуется аутентификация',
						code: 'AUTH_REQUIRED',
					});
				}
				
				const resourceOwnerId = await getResourceOwnerId(req);
				
				if (resourceOwnerId === null) {
					return res.status(404).json({
						success: false,
						error: 'Ресурс не найден',
						code: 'RESOURCE_NOT_FOUND',
					});
				}
				
				if (resourceOwnerId !== req.auth.account.id) {
					return res.status(403).json({
						success: false,
						error: 'Доступ запрещён',
						code: 'ACCESS_DENIED',
					});
				}
				
				next();
			} catch (error) {
				console.error('Resource owner check error:', error);
				return res.status(500).json({
					success: false,
					error: 'Ошибка проверки прав доступа',
					code: 'PERMISSION_ERROR',
				});
			}
		};
	};
	
	// ============================================
	// 4. RATE LIMITING ПО АККАУНТУ
	// ============================================
	// Простая защита от спама (можно заменить на Redis)
	private rateLimitMap = new Map<number, { count: number; resetAt: number }>();
	
	rateLimit = (maxRequests: number, windowMs: number) => {
		return (req: Request, res: Response, next: NextFunction) => {
			if (!req.auth) {
				// Если не аутентифицирован - пропускаем
				next();
				return;
			}
			
			const accountId = req.auth.account.id;
			const now = Date.now();
			
			const record = this.rateLimitMap.get(accountId);
			
			if (!record || now > record.resetAt) {
				// Новое окно
				this.rateLimitMap.set(accountId, {
					count: 1,
					resetAt: now + windowMs,
				});
				next();
				return;
			}
			
			if (record.count >= maxRequests) {
				return res.status(429).json({
					success: false,
					error: 'Слишком много запросов',
					code: 'RATE_LIMIT_EXCEEDED',
					retry_after: Math.ceil((record.resetAt - now) / 1000),
				});
			}
			
			record.count++;
			next();
		};
	};
	
	// ============================================
	// 5. ОЧИСТКА ИСТЁКШИХ СЕССИЙ
	// ============================================
	// Можно вызывать периодически через cron
	cleanupExpiredSessions = () => {
		try {
			const result = this.db
				.prepare('DELETE FROM sessions WHERE expires_at < datetime("now")')
				.run();
			
			console.log(`Cleaned up ${result.changes} expired sessions`);
		} catch (error) {
			console.error('Error cleaning up sessions:', error);
		}
	};
}

// ============================================
// ЭКСПОРТ ХЕЛПЕРОВ ДЛЯ ИСПОЛЬЗОВАНИЯ В КОНТРОЛЛЕРАХ
// ============================================

export function requireAuth(req: Request, res: Response): boolean {
	if (!req.auth) {
		res.status(401).json({
			success: false,
			error: 'Требуется аутентификация',
			code: 'AUTH_REQUIRED',
		});
		return false;
	}
	return true;
}

export function getAuthAccountId(req: Request): number | null {
	return req.auth?.account.id || null;
}

export function getAuthAccountUid(req: Request): string | null {
	return req.auth?.account.account_uid || null;
}