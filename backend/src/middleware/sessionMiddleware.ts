import { Request, Response, NextFunction } from 'express';
import { AuthSessionServiceInstance, AccountServiceInstance } from '../services/index';
import { Database } from 'better-sqlite3';
import { Account, Session } from '../types';

// Типы для расширения Request
declare global {
    namespace Express {
        interface Request {
            user?: Account;
            session?: Session;
        }
    }
}

// Фабрика для создания middleware с поддержкой заголовка Authorization
export function createAuthMiddleware() {
    return async function authMiddleware(
        req: Request,
        res: Response,
        next: NextFunction
    ) {
        try {
            let token: string | undefined;
            
            // ПРИОРИТЕТ 1: Проверяем Authorization header (Bearer token)
            const authHeader = req.headers.authorization;
            console.log(authHeader)
            if (authHeader && authHeader.startsWith('Bearer ')) {
                token = authHeader.substring(7); // Убираем "Bearer "
            }
            
            // ПРИОРИТЕТ 2: Если нет в Authorization, проверяем cookies
            if (!token) {
                token = req.cookies?.session_token;
            }
            
            // ПРИОРИТЕТ 3: Проверяем кастомный заголовок (опционально)
            if (!token) {
                token = req.headers['x-session-token'] as string;
            }
            
            console.log('Получен токен:', token ? 'Да' : 'Нет');
            
            if (!token) {
                return res.status(401).json({
                    success: false,
                    error: 'Authentication required. No session token provided.'
                });
            }

            // Проверяем валидность сессии
            const session = await AuthSessionServiceInstance.validateSession(token);

            if (!session) {
                // Очищаем куку, если она была
                // res.clearCookie('session_token');
                return res.status(401).json({
                    success: false,
                    error: 'Invalid or expired session'
                });
            }

            // Получаем аккаунт пользователя
            const account = await AccountServiceInstance.findByID(session.account_id);

            if (!account) {
                // Если аккаунт не найден, отзываем сессию
                AuthSessionServiceInstance.revokeSession(token);
                // res.clearCookie('session_token');
                return res.status(401).json({
                    success: false,
                    error: 'Account not found'
                });
            }

            // Проверяем, активен ли аккаунт
            if (!account.is_active) {
                return res.status(403).json({
                    success: false,
                    error: 'Account is deactivated'
                });
            }

            // Обновляем активность сессии
            updateSessionActivity(token);

            // Прикрепляем данные к запросу
            req.user = account;
            req.session = session;

            next();
        } catch (error) {
            console.error('Auth middleware error:', error);
            return res.status(500).json({
                success: false,
                error: 'Internal authentication error'
            });
        }
    };
}

// Обновленная функция для обновления активности сессии
function updateSessionActivity(token: string) {
    try {
        // Предполагаем, что у AuthSessionServiceInstance есть метод для обновления активности
        if (typeof (AuthSessionServiceInstance as any).updateSessionActivity === 'function') {
            (AuthSessionServiceInstance as any).updateSessionActivity(token);
        }
    } catch (error) {
        console.error('Error updating session activity:', error);
    }
}

// Расширенный middleware для проверки заголовков
export function createExtendedAuthMiddleware(options: {
    requireAuth?: boolean;
    allowedRoles?: string[];
    requireCompleted?: boolean;
} = {}) {
    return async (req: Request, res: Response, next: NextFunction) => {
        const authMiddleware = createAuthMiddleware();
        
        // Сначала проверяем авторизацию
        await authMiddleware(req, res, (err?: any) => {
            if (err) {
                if (options.requireAuth === false) {
                    // Если авторизация не обязательна, просто продолжаем
                    return next();
                }
                return next(err);
            }
            
            // Если пользователь не авторизован и авторизация обязательна
            if (!req.user && options.requireAuth !== false) {
                return res.status(401).json({
                    success: false,
                    error: 'Authentication required'
                });
            }
            
            // Проверка ролей
            if (options.allowedRoles && req.user) {
                // Предполагаем, что у Account есть поле role
                const userRole = (req.user as any).role || 'user';
                if (!options.allowedRoles.includes(userRole)) {
                    return res.status(403).json({
                        success: false,
                        error: 'Insufficient permissions'
                    });
                }
            }
            
            // Проверка завершенности регистрации
            if (options.requireCompleted && req.user && !req.user.is_completed) {
                return res.status(403).json({
                    success: false,
                    error: 'Account registration not completed'
                });
            }
            
            next();
        });
    };
}

// Middleware для CORS с поддержкой Authorization заголовка
export function corsWithAuth() {
    return (req: Request, res: Response, next: NextFunction) => {
        const allowedOrigins = [
            'http://localhost:3000',
            'http://localhost:5173',
            'https://yourdomain.com'
        ];

        const origin = req.headers.origin;
        if (origin && allowedOrigins.includes(origin)) {
            res.header('Access-Control-Allow-Origin', origin);
        }

        res.header('Access-Control-Allow-Credentials', 'true');
        res.header('Access-Control-Allow-Methods', 'GET, POST, PUT, DELETE, OPTIONS, PATCH');
        res.header('Access-Control-Allow-Headers',
            'Origin, X-Requested-With, Content-Type, Accept, Authorization, X-Session-Token, ngrok-skip-browser-warning'
        );
        res.header('Access-Control-Expose-Headers', 'Set-Cookie, Authorization');

        if (req.method === 'OPTIONS') {
            return res.sendStatus(200);
        }

        next();
    };
}

// Декораторы для маршрутов (опционально)
export function AuthRequired() {
    return function (target: any, propertyKey: string, descriptor: PropertyDescriptor) {
        const originalMethod = descriptor.value;
        
        descriptor.value = async function (req: Request, res: Response, next: NextFunction) {
            const authMiddleware = createAuthMiddleware();
            
            return authMiddleware(req, res, async () => {
                if (!req.user) {
                    return res.status(401).json({
                        success: false,
                        error: 'Authentication required'
                    });
                }
                return originalMethod.call(this, req, res, next);
            });
        };
        
        return descriptor;
    };
}

export function RoleRequired(roles: string | string[]) {
    return function (target: any, propertyKey: string, descriptor: PropertyDescriptor) {
        const originalMethod = descriptor.value;
        const requiredRoles = Array.isArray(roles) ? roles : [roles];
        
        descriptor.value = async function (req: Request, res: Response, next: NextFunction) {
            const authMiddleware = createAuthMiddleware();
            
            return authMiddleware(req, res, async () => {
                if (!req.user) {
                    return res.status(401).json({
                        success: false,
                        error: 'Authentication required'
                    });
                }
                
                const userRole = (req.user as any).role || 'user';
                if (!requiredRoles.includes(userRole)) {
                    return res.status(403).json({
                        success: false,
                        error: 'Insufficient permissions'
                    });
                }
                
                return originalMethod.call(this, req, res, next);
            });
        };
        
        return descriptor;
    };
}