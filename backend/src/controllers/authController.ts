// ============================================
// КОНТРОЛЛЕР АУТЕНТИФИКАЦИИ
// ============================================

import { Request, Response } from 'express';
import { Database } from 'better-sqlite3';
import {
	Account,
	AccountProvider,
	Session,
	LoginLog,
	RegistrationRequest,
	LoginPasswordRequest,
	AuthResponse,
	AccountInfo,
	SessionInfo,
	ProviderInfo,
	LoginPasswordResponse,
	AuthError,
	AuthErrorCode,
	OAuthPlatform,
	OAuthProviderData,
} from '../types/auth';
import {
	generateSessionToken,
	generateAccountUid,
	generateOAuthState,
	getSessionExpiry,
	isSessionExpired,
	validateUsername,
	extractRequestMetadata,
	extractTokenFromHeader,
	formatDateForSQLite,
	canAddProvider,
	MAX_OAUTH_PROVIDERS,
} from '../utils/auth';
import {
	getVKAuthUrl,
	getGoogleAuthUrl,
	handleOAuthCallback,
	TelegramAuthData,
} from '../utils/oauthProviders';

export class AuthController {
	private db: Database;
	private oauthStates: Map<string, { platform: OAuthPlatform; accountId?: number; timestamp: number }>;
	
	constructor(db: Database) {
		this.db = db;
		this.oauthStates = new Map();
		
		// Очистка старых состояний каждые 10 минут
		setInterval(() => this.cleanExpiredStates(), 10 * 60 * 1000);
	}
	
	// ============================================
	// 1. ПРОВЕРКА ДОСТУПНОСТИ НИКНЕЙМА
	// ============================================
	async checkUsername(req: Request, res: Response) {
		try {
			const { username } = req.body;
			
			if (!username) {
				return res.status(400).json({
					success: false,
					error: 'Никнейм обязателен',
				});
			}
			
			const validation = validateUsername(username);
			if (!validation.valid) {
				return res.status(400).json({
					success: false,
					error: validation.error,
				});
			}
			
			const existing = this.db
				.prepare('SELECT id FROM accounts WHERE username = ?')
				.get(username);
			
			return res.json({
				success: true,
				available: !existing,
				message: existing ? 'Никнейм занят' : 'Никнейм доступен',
			});
		} catch (error) {
			console.error('Error checking username:', error);
			return res.status(500).json({
				success: false,
				error: 'Ошибка проверки никнейма',
			});
		}
	}
	
	// ============================================
	// 2. НАЧАЛО OAuth FLOW
	// ============================================
	async startOAuth(req: Request, res: Response) {
		try {
			const { platform } = req.params as { platform: OAuthPlatform };
			const { account_id } = req.query; // Для привязки провайдера
			
			if (!['telegram', 'vk', 'google'].includes(platform)) {
				return res.status(400).json({
					success: false,
					error: 'Неизвестный провайдер',
				});
			}
			
			// Telegram использует Login Widget на фронтенде
			if (platform === 'telegram') {
				return res.json({
					success: true,
					message: 'Используйте Telegram Login Widget на фронтенде',
				});
			}
			
			// Генерируем состояние для защиты от CSRF
			const state = generateOAuthState();
			this.oauthStates.set(state, {
				platform,
				accountId: account_id ? Number(account_id) : undefined,
				timestamp: Date.now(),
			});
			
			// Получаем URL для редиректа
			let authUrl: string;
			if (platform === 'vk') {
				authUrl = getVKAuthUrl(state);
			} else if (platform === 'google') {
				authUrl = getGoogleAuthUrl(state);
			} else {
				return res.status(400).json({
					success: false,
					error: 'Неизвестный провайдер',
				});
			}
			
			return res.json({
				success: true,
				authUrl,
			});
		} catch (error) {
			console.error('Error starting OAuth:', error);
			return res.status(500).json({
				success: false,
				error: 'Ошибка начала OAuth',
			});
		}
	}
	
	// ============================================
	// 3. CALLBACK ОТ OAuth ПРОВАЙДЕРА
	// ============================================
	async oauthCallback(req: Request, res: Response) {
		try {
			// ПОЛУЧАЕМ platform ИЗ URL ПАРАМЕТРОВ ИЛИ ИЗ ТЕЛА ЗАПРОСА
			let platform: OAuthPlatform;
			
			// Если platform есть в URL params (для GET запросов)
			if (req.params.platform) {
				platform = req.params.platform as OAuthPlatform;
			}
			// Иначе если это Telegram POST запрос
			else if (req.body && req.body.id) {
				platform = 'telegram';
			}
			// Иначе ошибка
			else {
				return res.status(400).json({
					success: false,
					error: 'Не указан провайдер OAuth',
				});
			}
			
			console.log('🔐 OAuth callback for platform:', platform);
			
			const { code, state } = req.query as { code?: string; state?: string };
			
			// Для Telegram данные приходят в body
			const telegramData = req.body as TelegramAuthData;
			
			// Проверяем состояние (кроме Telegram)
			if (platform !== 'telegram') {
				if (!state || !this.oauthStates.has(state)) {
					return res.status(400).json({
						success: false,
						error: 'Неверное состояние OAuth',
					});
				}
			}
			
			// Получаем данные пользователя от провайдера
			const providerData = await handleOAuthCallback(
				platform,
				code,
				platform === 'telegram' ? telegramData : undefined
			);
			
			// Проверяем, существует ли аккаунт с этим провайдером
			const existingProvider = this.db
				.prepare(
					'SELECT account_id FROM account_providers WHERE platform_name = ? AND platform_user_id = ?'
				)
				.get(providerData.platform, providerData.platform_user_id) as
				| { account_id: number }
				| undefined;
			
			if (existingProvider) {
				// Аккаунт существует - создаём сессию
				const account = this.getAccountById(existingProvider.account_id);
				if (!account) {
					throw new AuthError(
						AuthErrorCode.ACCOUNT_NOT_FOUND,
						'Аккаунт не найден',
						404
					);
				}
				
				const session = await this.createSession(
					account.id,
					extractRequestMetadata(req)
				);
				
				await this.logLogin(
					account.id,
					platform,
					true,
					extractRequestMetadata(req)
				);
				
				const response: AuthResponse = {
					success: true,
					account: this.formatAccountInfo(account),
					session: {
						token: session.token,
						expires_at: session.expires_at,
						account_uid: account.account_uid,
					},
				};
				
				return res.json(response);
			} else {
				// Аккаунт не существует - нужна регистрация
				const response: AuthResponse = {
					success: true,
					needs_registration: true,
					message: 'Требуется регистрация',
				};
				
				// Сохраняем данные провайдера в сессии для последующей регистрации
				req.session = req.session || {};
				req.session.tempProviderData = providerData;
				
				return res.json(response);
			}
		} catch (error) {
			console.error('Error in OAuth callback:', error);
			if (error instanceof AuthError) {
				return res.status(error.statusCode).json({
					success: false,
					error: error.message,
				});
			}
			return res.status(500).json({
				success: false,
				error: 'Ошибка OAuth авторизации',
			});
		}
	}
	
	// ============================================
	// 4. РЕГИСТРАЦИЯ ПОСЛЕ OAuth
	// ============================================
	async registerWithOAuth(req: Request, res: Response) {
		try {
			const registrationData: RegistrationRequest = req.body;
			
			// Валидация никнейма
			const usernameValidation = validateUsername(registrationData.username);
			if (!usernameValidation.valid) {
				return res.status(400).json({
					success: false,
					error: usernameValidation.error,
				});
			}
			
			// Проверяем, что никнейм свободен
			const existingUser = this.db
				.prepare('SELECT id FROM accounts WHERE username = ?')
				.get(registrationData.username);
			
			if (existingUser) {
				return res.status(400).json({
					success: false,
					error: 'Никнейм уже занят',
				});
			}
			
			// Проверяем, что провайдер не привязан к другому аккаунту
			const existingProvider = this.db
				.prepare(
					'SELECT account_id FROM account_providers WHERE platform_name = ? AND platform_user_id = ?'
				)
				.get(
					registrationData.provider_data.platform,
					registrationData.provider_data.platform_user_id
				);
			
			if (existingProvider) {
				return res.status(400).json({
					success: false,
					error: 'Этот аккаунт провайдера уже привязан к другому пользователю',
				});
			}
			
			// Создаём аккаунт
			const accountUid = generateAccountUid();
			const now = formatDateForSQLite(new Date());
			
			const insertAccount = this.db.prepare(`
                INSERT INTO accounts (
                    account_uid, username, encrypted_account_key,
                    encrypted_validation, salt, created_at, last_login, is_active
                ) VALUES (?, ?, ?, ?, ?, ?, ?, 1)
            `);
			
			const result = insertAccount.run(
				accountUid,
				registrationData.username,
				registrationData.encrypted_account_key,
				registrationData.encrypted_validation,
				registrationData.salt,
				now,
				now
			);
			
			const accountId = result.lastInsertRowid as number;
			
			// Привязываем OAuth провайдер
			this.linkProviderToAccount(accountId, registrationData.provider_data);
			
			// Создаём сессию
			const session = await this.createSession(
				accountId,
				extractRequestMetadata(req)
			);
			
			// Логируем вход
			await this.logLogin(
				accountId,
				registrationData.provider_data.platform,
				true,
				extractRequestMetadata(req)
			);
			
			const account = this.getAccountById(accountId);
			if (!account) {
				throw new Error('Failed to retrieve created account');
			}
			
			const response: AuthResponse = {
				success: true,
				account: this.formatAccountInfo(account),
				session: {
					token: session.token,
					expires_at: session.expires_at,
					account_uid: accountUid,
				},
				message: 'Регистрация успешна',
			};
			
			return res.json(response);
		} catch (error) {
			console.error('Error registering with OAuth:', error);
			return res.status(500).json({
				success: false,
				error: 'Ошибка регистрации',
			});
		}
	}
	
	// ============================================
	// 5. ВХОД ПО ПАРОЛЮ
	// ============================================
	async loginWithPassword(req: Request, res: Response) {
		try {
			const { username }: LoginPasswordRequest = req.body;
			
			if (!username) {
				return res.status(400).json({
					success: false,
					error: 'Никнейм обязателен',
				});
			}
			
			// Находим аккаунт
			const account = this.db
				.prepare('SELECT * FROM accounts WHERE username = ?')
				.get(username) as Account | undefined;
			
			if (!account) {
				return res.status(404).json({
					success: false,
					error: 'Аккаунт не найден',
				});
			}
			
			if (!account.is_active) {
				return res.status(403).json({
					success: false,
					error: 'Аккаунт отключён',
				});
			}
			
			// Возвращаем зашифрованные данные для расшифровки на клиенте
			const response: LoginPasswordResponse = {
				success: true,
				encrypted_account_key: account.encrypted_account_key,
				encrypted_validation: account.encrypted_validation,
				salt: account.salt,
				account_uid: account.account_uid,
				message: 'Данные для расшифровки получены',
			};
			
			return res.json(response);
		} catch (error) {
			console.error('Error logging in with password:', error);
			return res.status(500).json({
				success: false,
				error: 'Ошибка входа',
			});
		}
	}
	
	// ============================================
	// 6. ПОДТВЕРЖДЕНИЕ ВХОДА (после расшифровки на клиенте)
	// ============================================
	async confirmLogin(req: Request, res: Response) {
		try {
			const { account_uid, validation_success } = req.body;
			
			if (!validation_success) {
				return res.status(401).json({
					success: false,
					error: 'Неверный пароль',
				});
			}
			
			const account = this.db
				.prepare('SELECT * FROM accounts WHERE account_uid = ?')
				.get(account_uid) as Account | undefined;
			
			if (!account) {
				return res.status(404).json({
					success: false,
					error: 'Аккаунт не найден',
				});
			}
			
			// Создаём сессию
			const session = await this.createSession(
				account.id,
				extractRequestMetadata(req)
			);
			
			// Логируем вход
			await this.logLogin(
				account.id,
				'password',
				true,
				extractRequestMetadata(req)
			);
			
			// Обновляем last_login
			this.db
				.prepare('UPDATE accounts SET last_login = ? WHERE id = ?')
				.run(formatDateForSQLite(new Date()), account.id);
			
			const response: AuthResponse = {
				success: true,
				account: this.formatAccountInfo(account),
				session: {
					token: session.token,
					expires_at: session.expires_at,
					account_uid: account.account_uid,
				},
			};
			
			return res.json(response);
		} catch (error) {
			console.error('Error confirming login:', error);
			return res.status(500).json({
				success: false,
				error: 'Ошибка подтверждения входа',
			});
		}
	}
	
	// ============================================
	// ВСПОМОГАТЕЛЬНЫЕ МЕТОДЫ
	// ============================================
	
	private async createSession(
		accountId: number,
		metadata: ReturnType<typeof extractRequestMetadata>
	): Promise<Session> {
		const token = generateSessionToken();
		const expiresAt = getSessionExpiry(30);
		
		const insert = this.db.prepare(`
            INSERT INTO sessions (
                account_id, token, expires_at, user_agent,
                ip_address, device_info, location, is_active
            ) VALUES (?, ?, ?, ?, ?, ?, ?, 1)
        `);
		
		const result = insert.run(
			accountId,
			token,
			formatDateForSQLite(expiresAt),
			metadata.userAgent,
			metadata.ip,
			metadata.device,
			metadata.location || null
		);
		
		return this.db
			.prepare('SELECT * FROM sessions WHERE id = ?')
			.get(result.lastInsertRowid) as Session;
	}
	
	private linkProviderToAccount(accountId: number, providerData: OAuthProviderData) {
		const insert = this.db.prepare(`
            INSERT INTO account_providers (
                account_id, platform_name, platform_user_id,
                platform_access_token, platform_data
            ) VALUES (?, ?, ?, ?, ?)
        `);
		
		insert.run(
			accountId,
			providerData.platform,
			providerData.platform_user_id,
			providerData.access_token || null,
			JSON.stringify(providerData.profile)
		);
	}
	
	private async logLogin(
		accountId: number,
		method: 'password' | 'telegram' | 'vk' | 'google',
		success: boolean,
		metadata: ReturnType<typeof extractRequestMetadata>,
		error?: string
	) {
		const insert = this.db.prepare(`
            INSERT INTO login_logs (
                account_id, login_method, success, ip_address,
                user_agent, device_info, location, error_message
            ) VALUES (?, ?, ?, ?, ?, ?, ?, ?)
        `);
		
		insert.run(
			accountId,
			method,
			success ? 1 : 0,
			metadata.ip,
			metadata.userAgent,
			metadata.device,
			metadata.location || null,
			error || null
		);
	}
	
	private getAccountById(id: number): Account | undefined {
		return this.db
			.prepare('SELECT * FROM accounts WHERE id = ?')
			.get(id) as Account | undefined;
	}
	
	private formatAccountInfo(account: Account): AccountInfo {
		const providers = this.db
			.prepare('SELECT * FROM account_providers WHERE account_id = ?')
			.all(account.id) as AccountProvider[];
		
		return {
			account_uid: account.account_uid,
			username: account.username,
			created_at: account.created_at,
			last_login: account.last_login,
			providers: providers.map((p) => ({
				platform: p.platform_name,
				display_name: JSON.parse(p.platform_data || '{}').display_name || '',
				avatar: JSON.parse(p.platform_data || '{}').avatar,
				connected_at: p.created_at,
			})),
		};
	}
	
	private cleanExpiredStates() {
		const now = Date.now();
		const expiry = 10 * 60 * 1000; // 10 минут
		
		for (const [state, data] of this.oauthStates.entries()) {
			if (now - data.timestamp > expiry) {
				this.oauthStates.delete(state);
			}
		}
	}
	
	// ============================================
	// 7. ВЫХОД ИЗ СИСТЕМЫ
	// ============================================
	async logout(req: Request, res: Response) {
		try {
			const authHeader = req.headers.authorization;
			const token = extractTokenFromHeader(authHeader);
			
			if (!token) {
				return res.status(401).json({
					success: false,
					error: 'Токен не предоставлен',
				});
			}
			
			// Деактивируем сессию
			this.db
				.prepare('UPDATE sessions SET is_active = 0 WHERE token = ?')
				.run(token);
			
			return res.json({
				success: true,
				message: 'Выход выполнен',
			});
		} catch (error) {
			console.error('Error logging out:', error);
			return res.status(500).json({
				success: false,
				error: 'Ошибка выхода',
			});
		}
	}
	
	// ============================================
	// 8. ПОЛУЧИТЬ ТЕКУЩУЮ СЕССИЮ
	// ============================================
	async getCurrentSession(req: Request, res: Response) {
		try {
			const authHeader = req.headers.authorization;
			const token = extractTokenFromHeader(authHeader);
			
			if (!token) {
				return res.status(401).json({
					success: false,
					error: 'Токен не предоставлен',
				});
			}
			
			const session = this.db
				.prepare('SELECT * FROM sessions WHERE token = ? AND is_active = 1')
				.get(token) as Session | undefined;
			
			if (!session) {
				return res.status(401).json({
					success: false,
					error: 'Сессия не найдена',
				});
			}
			
			if (isSessionExpired(session.expires_at)) {
				return res.status(401).json({
					success: false,
					error: 'Сессия истекла',
				});
			}
			
			const account = this.getAccountById(session.account_id);
			if (!account) {
				return res.status(404).json({
					success: false,
					error: 'Аккаунт не найден',
				});
			}
			
			return res.json({
				success: true,
				account: this.formatAccountInfo(account),
				session: {
					token: session.token,
					expires_at: session.expires_at,
					account_uid: account.account_uid,
				},
			});
		} catch (error) {
			console.error('Error getting current session:', error);
			return res.status(500).json({
				success: false,
				error: 'Ошибка получения сессии',
			});
		}
	}
	
	// ============================================
	// 9. ПОЛУЧИТЬ ИСТОРИЮ СЕССИЙ
	// ============================================
	async getSessionHistory(req: Request, res: Response) {
		try {
			const authHeader = req.headers.authorization;
			const token = extractTokenFromHeader(authHeader);
			
			if (!token) {
				return res.status(401).json({
					success: false,
					error: 'Токен не предоставлен',
				});
			}
			
			const currentSession = this.db
				.prepare('SELECT * FROM sessions WHERE token = ? AND is_active = 1')
				.get(token) as Session | undefined;
			
			if (!currentSession) {
				return res.status(401).json({
					success: false,
					error: 'Сессия не найдена',
				});
			}
			
			const sessions = this.db
				.prepare(`
                    SELECT * FROM sessions
                    WHERE account_id = ?
                    ORDER BY created_at DESC
                    LIMIT 50
                `)
				.all(currentSession.account_id) as Session[];
			
			const history = sessions.map((s) => ({
				id: s.id,
				created_at: s.created_at,
				last_activity: s.last_activity,
				ip_address: s.ip_address || 'unknown',
				device_info: s.device_info || 'unknown',
				location: s.location,
				is_current: s.token === token,
				is_active: Boolean(s.is_active),
			}));
			
			return res.json({
				success: true,
				sessions: history,
			});
		} catch (error) {
			console.error('Error getting session history:', error);
			return res.status(500).json({
				success: false,
				error: 'Ошибка получения истории сессий',
			});
		}
	}
	
	// ============================================
	// 10. ПРИВЯЗАТЬ НОВЫЙ ПРОВАЙДЕР
	// ============================================
	async linkProvider(req: Request, res: Response) {
		try {
			const authHeader = req.headers.authorization;
			const token = extractTokenFromHeader(authHeader);
			
			if (!token) {
				return res.status(401).json({
					success: false,
					error: 'Токен не предоставлен',
				});
			}
			
			const session = this.db
				.prepare('SELECT * FROM sessions WHERE token = ? AND is_active = 1')
				.get(token) as Session | undefined;
			
			if (!session) {
				return res.status(401).json({
					success: false,
					error: 'Сессия не найдена',
				});
			}
			
			const { provider_data }: { provider_data: OAuthProviderData } = req.body;
			
			// Проверяем лимит провайдеров
			const providerCount = this.db
				.prepare('SELECT COUNT(*) as count FROM account_providers WHERE account_id = ?')
				.get(session.account_id) as { count: number };
			
			if (!canAddProvider(providerCount.count)) {
				return res.status(400).json({
					success: false,
					error: `Максимум ${MAX_OAUTH_PROVIDERS} провайдера на аккаунт`,
				});
			}
			
			// Проверяем, что этот провайдер не привязан к другому аккаунту
			const existingProvider = this.db
				.prepare(
					'SELECT account_id FROM account_providers WHERE platform_name = ? AND platform_user_id = ?'
				)
				.get(provider_data.platform, provider_data.platform_user_id);
			
			if (existingProvider) {
				return res.status(400).json({
					success: false,
					error: 'Этот провайдер уже привязан к другому аккаунту',
				});
			}
			
			// Проверяем, что этот тип провайдера ещё не привязан
			const existingPlatform = this.db
				.prepare(
					'SELECT id FROM account_providers WHERE account_id = ? AND platform_name = ?'
				)
				.get(session.account_id, provider_data.platform);
			
			if (existingPlatform) {
				return res.status(400).json({
					success: false,
					error: 'Провайдер этого типа уже привязан',
				});
			}
			
			// Привязываем провайдер
			this.linkProviderToAccount(session.account_id, provider_data);
			
			const account = this.getAccountById(session.account_id);
			if (!account) {
				throw new Error('Account not found');
			}
			
			return res.json({
				success: true,
				account: this.formatAccountInfo(account),
				message: 'Провайдер успешно привязан',
			});
		} catch (error) {
			console.error('Error linking provider:', error);
			return res.status(500).json({
				success: false,
				error: 'Ошибка привязки провайдера',
			});
		}
	}
	
	// ============================================
	// 11. ОТВЯЗАТЬ ПРОВАЙДЕР
	// ============================================
	async unlinkProvider(req: Request, res: Response) {
		try {
			const authHeader = req.headers.authorization;
			const token = extractTokenFromHeader(authHeader);
			
			if (!token) {
				return res.status(401).json({
					success: false,
					error: 'Токен не предоставлен',
				});
			}
			
			const session = this.db
				.prepare('SELECT * FROM sessions WHERE token = ? AND is_active = 1')
				.get(token) as Session | undefined;
			
			if (!session) {
				return res.status(401).json({
					success: false,
					error: 'Сессия не найдена',
				});
			}
			
			const { platform } = req.params as { platform: OAuthPlatform };
			
			// Проверяем, что останется хотя бы один способ входа
			const providerCount = this.db
				.prepare('SELECT COUNT(*) as count FROM account_providers WHERE account_id = ?')
				.get(session.account_id) as { count: number };
			
			if (providerCount.count <= 1) {
				return res.status(400).json({
					success: false,
					error: 'Нельзя отвязать последний провайдер',
				});
			}
			
			// Удаляем провайдер
			const result = this.db
				.prepare(
					'DELETE FROM account_providers WHERE account_id = ? AND platform_name = ?'
				)
				.run(session.account_id, platform);
			
			if (result.changes === 0) {
				return res.status(404).json({
					success: false,
					error: 'Провайдер не найден',
				});
			}
			
			const account = this.getAccountById(session.account_id);
			if (!account) {
				throw new Error('Account not found');
			}
			
			return res.json({
				success: true,
				account: this.formatAccountInfo(account),
				message: 'Провайдер отвязан',
			});
		} catch (error) {
			console.error('Error unlinking provider:', error);
			return res.status(500).json({
				success: false,
				error: 'Ошибка отвязки провайдера',
			});
		}
	}
	
	// ============================================
	// 12. ПОЛУЧИТЬ ПРИВЯЗАННЫЕ ПРОВАЙДЕРЫ
	// ============================================
	async getProviders(req: Request, res: Response) {
		try {
			const authHeader = req.headers.authorization;
			const token = extractTokenFromHeader(authHeader);
			
			if (!token) {
				return res.status(401).json({
					success: false,
					error: 'Токен не предоставлен',
				});
			}
			
			const session = this.db
				.prepare('SELECT * FROM sessions WHERE token = ? AND is_active = 1')
				.get(token) as Session | undefined;
			
			if (!session) {
				return res.status(401).json({
					success: false,
					error: 'Сессия не найдена',
				});
			}
			
			const providers = this.db
				.prepare('SELECT * FROM account_providers WHERE account_id = ?')
				.all(session.account_id) as AccountProvider[];
			
			const formattedProviders: ProviderInfo[] = providers.map((p) => {
				const profile = JSON.parse(p.platform_data || '{}');
				return {
					platform: p.platform_name,
					display_name: profile.display_name || '',
					avatar: profile.avatar,
					connected_at: p.created_at,
				};
			});
			
			return res.json({
				success: true,
				providers: formattedProviders,
				max_providers: MAX_OAUTH_PROVIDERS,
				can_add_more: canAddProvider(providers.length),
			});
		} catch (error) {
			console.error('Error getting providers:', error);
			return res.status(500).json({
				success: false,
				error: 'Ошибка получения провайдеров',
			});
		}
	}
}