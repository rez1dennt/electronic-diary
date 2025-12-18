// ============================================
// ТИПЫ ДЛЯ СИСТЕМЫ АУТЕНТИФИКАЦИИ
// ============================================

// 1. БАЗОВЫЕ ТИПЫ ПРОВАЙДЕРОВ
export type OAuthPlatform = 'telegram' | 'vk' | 'google';

// 2. МОДЕЛИ БД
export interface Account {
	id: number;
	account_uid: string;
	username: string;
	encrypted_account_key: string;
	encrypted_validation: string;
	salt: string;
	created_at: string;
	last_login: string | null;
	is_active: number; // SQLite boolean
}

export interface AccountProvider {
	id: number;
	account_id: number;
	platform_name: OAuthPlatform;
	platform_user_id: string;
	platform_access_token: string | null;
	platform_refresh_token: string | null;
	platform_data: string | null; // JSON string
	created_at: string;
	updated_at: string;
}

export interface Session {
	id: number;
	account_id: number;
	token: string;
	expires_at: string;
	created_at: string;
	last_activity: string;
	user_agent: string | null;
	ip_address: string | null;
	device_info: string | null;
	location: string | null;
	is_active: number; // SQLite boolean
}

export interface LoginLog {
	id: number;
	account_id: number;
	login_method: 'password' | OAuthPlatform;
	success: number; // SQLite boolean
	ip_address: string | null;
	user_agent: string | null;
	device_info: string | null;
	location: string | null;
	error_message: string | null;
	created_at: string;
}

// 3. DTO ДЛЯ OAuth ПРОВАЙДЕРОВ
export interface OAuthProviderData {
	platform: OAuthPlatform;
	platform_user_id: string;
	access_token?: string;
	refresh_token?: string;
	profile: {
		username?: string;
		display_name?: string;
		first_name?: string;
		last_name?: string;
		avatar?: string;
		email?: string;
		[key: string]: any; // Дополнительные поля провайдеров
	};
}

// 4. ЗАПРОСЫ НА РЕГИСТРАЦИЮ И ВХОД
export interface RegistrationRequest {
	username: string;
	encrypted_account_key: string;
	encrypted_validation: string;
	salt: string;
	provider_data: OAuthProviderData;
}

export interface LoginPasswordRequest {
	username: string;
	// ВАЖНО: Пароль НЕ отправляется на сервер!
	// Клиент использует пароль локально для расшифровки
}

export interface LinkProviderRequest {
	provider_data: OAuthProviderData;
}

// 5. ОТВЕТЫ СЕРВЕРА
export interface AuthResponse {
	success: boolean;
	needs_registration?: boolean; // Для OAuth когда аккаунта нет
	account?: AccountInfo;
	session?: SessionInfo;
	message?: string;
	error?: string;
}

export interface AccountInfo {
	account_uid: string;
	username: string;
	created_at: string;
	last_login: string | null;
	providers: ProviderInfo[];
}

export interface ProviderInfo {
	platform: OAuthPlatform;
	display_name: string;
	avatar?: string;
	connected_at: string;
}

export interface SessionInfo {
	token: string;
	expires_at: string;
	account_uid: string;
}

export interface LoginPasswordResponse {
	success: boolean;
	encrypted_account_key?: string;
	encrypted_validation?: string;
	salt?: string;
	account_uid?: string;
	message?: string;
	error?: string;
}

// 6. ДАННЫЕ ИЗ ЗАПРОСА (Express)
export interface RequestMetadata {
	ip: string;
	userAgent: string;
	device: string;
	location?: string;
}

// 7. КОНФИГУРАЦИЯ OAuth ПРОВАЙДЕРОВ
export interface OAuthConfig {
	telegram: {
		botToken: string;
		botUsername: string;
	};
	vk: {
		clientId: string;
		clientSecret: string;
		redirectUri: string;
	};
	google: {
		clientId: string;
		clientSecret: string;
		redirectUri: string;
	};
}

// 8. СОСТОЯНИЯ OAuth (для защиты от CSRF)
export interface OAuthState {
	state: string;
	platform: OAuthPlatform;
	account_id?: number; // Если привязываем провайдер к существующему аккаунту
	created_at: number;
}

// 9. УВЕДОМЛЕНИЯ О НОВОМ ВХОДЕ
export interface NewLoginNotification {
	account_id: number;
	username: string;
	login_method: string;
	ip: string;
	device: string;
	location?: string;
	timestamp: string;
}

// 10. ИСТОРИЯ СЕССИЙ (для UI)
export interface SessionHistoryItem {
	id: number;
	created_at: string;
	last_activity: string;
	ip_address: string;
	device_info: string;
	location?: string;
	is_current: boolean;
	is_active: boolean;
}

// 11. ОШИБКИ АУТЕНТИФИКАЦИИ
export enum AuthErrorCode {
	INVALID_CREDENTIALS = 'INVALID_CREDENTIALS',
	ACCOUNT_NOT_FOUND = 'ACCOUNT_NOT_FOUND',
	USERNAME_TAKEN = 'USERNAME_TAKEN',
	PROVIDER_ALREADY_LINKED = 'PROVIDER_ALREADY_LINKED',
	MAX_PROVIDERS_REACHED = 'MAX_PROVIDERS_REACHED',
	PROVIDER_USER_TAKEN = 'PROVIDER_USER_TAKEN',
	SESSION_EXPIRED = 'SESSION_EXPIRED',
	INVALID_TOKEN = 'INVALID_TOKEN',
	ACCOUNT_DISABLED = 'ACCOUNT_DISABLED',
	OAUTH_ERROR = 'OAUTH_ERROR',
	VALIDATION_ERROR = 'VALIDATION_ERROR',
}

export class AuthError extends Error {
	constructor(
		public code: AuthErrorCode,
		message: string,
		public statusCode: number = 400
	) {
		super(message);
		this.name = 'AuthError';
	}
}