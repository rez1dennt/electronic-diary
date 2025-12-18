// ============================================
// УТИЛИТЫ ДЛЯ АУТЕНТИФИКАЦИИ
// ============================================

import crypto from 'crypto';
import { v4 as uuidv4 } from 'uuid';

// 1. ГЕНЕРАЦИЯ ТОКЕНОВ
export function generateSessionToken(): string {
	return crypto.randomBytes(32).toString('hex');
}

export function generateAccountUid(): string {
	return uuidv4();
}

export function generateOAuthState(): string {
	return crypto.randomBytes(32).toString('base64url');
}

// 2. РАБОТА СО ВРЕМЕНЕМ СЕССИЙ
export function getSessionExpiry(days: number = 30): Date {
	const expiry = new Date();
	expiry.setDate(expiry.getDate() + days);
	return expiry;
}

export function isSessionExpired(expiresAt: string): boolean {
	return new Date(expiresAt) < new Date();
}

// 3. ВАЛИДАЦИЯ USERNAME
export interface UsernameValidation {
	valid: boolean;
	error?: string;
}

export function validateUsername(username: string): UsernameValidation {
	// Минимум 3 символа
	if (username.length < 3) {
		return { valid: false, error: 'Никнейм должен быть минимум 3 символа' };
	}
	
	// Максимум 32 символа
	if (username.length > 32) {
		return { valid: false, error: 'Никнейм не может быть длиннее 32 символов' };
	}
	
	// Только латиница, цифры, подчёркивание, дефис
	const validPattern = /^[a-zA-Z0-9_-]+$/;
	if (!validPattern.test(username)) {
		return {
			valid: false,
			error: 'Никнейм может содержать только латиницу, цифры, _ и -'
		};
	}
	
	// Не может начинаться с цифры
	if (/^\d/.test(username)) {
		return { valid: false, error: 'Никнейм не может начинаться с цифры' };
	}
	
	return { valid: true };
}

// 4. ИЗВЛЕЧЕНИЕ МЕТАДАННЫХ ИЗ ЗАПРОСА
import { Request } from 'express';

export interface RequestMetadata {
	ip: string;
	userAgent: string;
	device: string;
	location?: string;
}

export function extractRequestMetadata(req: Request): RequestMetadata {
	const ip = (req.headers['x-forwarded-for'] as string)?.split(',')[0]?.trim()
		|| req.socket.remoteAddress
		|| 'unknown';
	
	const userAgent = req.headers['user-agent'] || 'unknown';
	
	// Определяем тип устройства из User Agent
	let device = 'unknown';
	if (userAgent.includes('Mobile')) {
		device = 'mobile';
	} else if (userAgent.includes('Tablet')) {
		device = 'tablet';
	} else if (userAgent.includes('Windows') || userAgent.includes('Mac') || userAgent.includes('Linux')) {
		device = 'desktop';
	}
	
	// Можно добавить геолокацию через IP (например, через geoip-lite)
	// Пока оставляем undefined
	
	return {
		ip,
		userAgent,
		device,
		location: undefined
	};
}

// 5. ПАРСИНГ ТОКЕНА ИЗ ЗАГОЛОВКА
export function extractTokenFromHeader(authHeader: string | undefined): string | null {
	if (!authHeader) return null;
	
	const parts = authHeader.split(' ');
	if (parts.length !== 2 || parts[0] !== 'Bearer') {
		return null;
	}
	
	return parts[1];
}

// 6. ХЭШИРОВАНИЕ ДЛЯ ИНДЕКСАЦИИ (не для паролей!)
export function hashForIndex(value: string): string {
	return crypto.createHash('sha256').update(value).digest('hex');
}

// 7. БЕЗОПАСНОЕ СРАВНЕНИЕ СТРОК (защита от timing attacks)
export function secureCompare(a: string, b: string): boolean {
	if (a.length !== b.length) return false;
	return crypto.timingSafeEqual(Buffer.from(a), Buffer.from(b));
}

// 8. ФОРМАТИРОВАНИЕ ДАТЫ ДЛЯ SQLITE
export function formatDateForSQLite(date: Date): string {
	return date.toISOString().replace('T', ' ').substring(0, 19);
}

// 9. ОЧИСТКА ДАННЫХ ПРОВАЙДЕРА (удаление чувствительной инфы)
export function sanitizeProviderData(data: any): any {
	const { access_token, refresh_token, ...safe } = data;
	return safe;
}

// 10. ПРОВЕРКА ЛИМИТА ПРОВАЙДЕРОВ
export const MAX_OAUTH_PROVIDERS = 3;

export function canAddProvider(currentCount: number): boolean {
	return currentCount < MAX_OAUTH_PROVIDERS;
}