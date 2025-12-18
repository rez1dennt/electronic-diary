// ============================================
// УТИЛИТЫ ДЛЯ РАБОТЫ С OAuth ПРОВАЙДЕРАМИ
// ============================================

import crypto from 'crypto';
import axios from 'axios';
import { OAuthPlatform, OAuthProviderData, AuthError, AuthErrorCode } from '../types/auth';

// 1. КОНФИГУРАЦИЯ ПРОВАЙДЕРОВ (из переменных окружения)
export const OAuthConfigs = {
	telegram: {
		botToken: process.env.TELEGRAM_BOT_TOKEN || '',
		botUsername: process.env.TELEGRAM_BOT_USERNAME || '',
	},
	vk: {
		clientId: process.env.VK_CLIENT_ID || '',
		clientSecret: process.env.VK_CLIENT_SECRET || '',
		redirectUri: process.env.VK_REDIRECT_URI || 'http://localhost:3000/api/auth/oauth/vk/callback',
	},
	google: {
		clientId: process.env.GOOGLE_CLIENT_ID || '',
		clientSecret: process.env.GOOGLE_CLIENT_SECRET || '',
		redirectUri: process.env.GOOGLE_REDIRECT_URI || 'http://localhost:3000/api/auth/oauth/google/callback',
	},
};

// 2. TELEGRAM LOGIN WIDGET
export interface TelegramAuthData {
	id: number;
	first_name: string;
	last_name?: string;
	username?: string;
	photo_url?: string;
	auth_date: number;
	hash: string;
}

export function verifyTelegramAuth(data: TelegramAuthData): boolean {
	console.log('🔐 Verifying Telegram auth...');
	console.log('Telegram data:', {
		id: data.id,
		username: data.username,
		hash: data.hash?.substring(0, 10) + '...',
		auth_date: data.auth_date
	});
	
	try {
		// Проверяем обязательные поля
		const requiredFields = ['id', 'hash', 'auth_date'];
		for (const field of requiredFields) {
			if (!data[field]) {
				console.error(`Missing required field: ${field}`);
				return false;
			}
		}
		
		// Проверяем время (данные должны быть не старше 24 часов)
		const authTime = parseInt(data.auth_date);
		const now = Math.floor(Date.now() / 1000);
		
		console.log('Time check:', {
			authTime,
			now,
			diff: now - authTime,
			maxAllowed: 86400
		});
		
		if (now - authTime > 86400) { // 24 часа
			console.error('Telegram auth data expired');
			return false;
		}
		
		// ПРОВЕРКА ПОДПИСИ
		// Алгоритм из документации Telegram:
		// 1. Собираем все поля кроме hash
		// 2. Сортируем по алфавиту
		// 3. Создаём строку в формате key=value\n
		// 4. Считаем HMAC SHA-256
		
		const checkData: any = { ...data };
		delete checkData.hash;
		
		// Сортируем ключи по алфавиту
		const keys = Object.keys(checkData).sort();
		
		// Создаём строку для проверки
		let dataCheckArr: string[] = [];
		keys.forEach(key => {
			dataCheckArr.push(`${key}=${checkData[key]}`);
		});
		
		const dataCheckString = dataCheckArr.join('\n');
		console.log('Data check string:', dataCheckString);
		
		// Проверяем подпись
		if (!process.env.TELEGRAM_BOT_TOKEN) {
			console.warn('⚠️ TELEGRAM_BOT_TOKEN not set in .env.client');
			console.warn('⚠️ Skipping signature verification');
			return true; // В разработке пропускаем проверку
		}
		
		// Проверяем подпись
		const crypto = require('crypto');
		
		// Создаём секретный ключ из токена бота
		const secretKey = crypto
			.createHash('sha256')
			.update(process.env.TELEGRAM_BOT_TOKEN)
			.digest();
		
		console.log('Secret key length:', secretKey.length);
		
		// Создаём HMAC
		const hmac = crypto
			.createHmac('sha256', secretKey)
			.update(dataCheckString)
			.digest('hex');
		
		console.log('HMAC calculated:', hmac.substring(0, 10) + '...');
		console.log('Expected hash:', data.hash.substring(0, 10) + '...');
		
		// Сравниваем
		const isValid = hmac === data.hash;
		console.log('Signature valid:', isValid);
		
		return isValid;
		
	} catch (error) {
		console.error('❌ Error verifying Telegram auth:', error);
		console.error('Error stack:', error.stack);
		return false;
	}
}

export function parseTelegramData(authData: TelegramAuthData): OAuthProviderData {
	return {
		platform: 'telegram',
		platform_user_id: authData.id.toString(),
		profile: {
			username: authData.username,
			display_name: `${authData.first_name}${authData.last_name ? ' ' + authData.last_name : ''}`,
			first_name: authData.first_name,
			last_name: authData.last_name,
			avatar: authData.photo_url,
		},
	};
}

// 3. VK OAuth
export function getVKAuthUrl(state: string): string {
	const params = new URLSearchParams({
		client_id: OAuthConfigs.vk.clientId,
		redirect_uri: OAuthConfigs.vk.redirectUri,
		response_type: 'code',
		scope: 'email',
		state,
		v: '5.131',
	});
	
	return `https://oauth.vk.com/authorize?${params.toString()}`;
}

export async function getVKAccessToken(code: string): Promise<{
	access_token: string;
	user_id: number;
	email?: string;
}> {
	try {
		const response = await axios.get('https://oauth.vk.com/access_token', {
			params: {
				client_id: OAuthConfigs.vk.clientId,
				client_secret: OAuthConfigs.vk.clientSecret,
				redirect_uri: OAuthConfigs.vk.redirectUri,
				code,
			},
		});
		
		return response.data;
	} catch (error) {
		throw new AuthError(
			AuthErrorCode.OAUTH_ERROR,
			'Ошибка получения токена VK',
			500
		);
	}
}

export async function getVKUserInfo(accessToken: string, userId: number): Promise<OAuthProviderData> {
	try {
		const response = await axios.get('https://api.vk.com/method/users.get', {
			params: {
				user_ids: userId,
				fields: 'photo_200,screen_name',
				access_token: accessToken,
				v: '5.131',
			},
		});
		
		const user = response.data.response[0];
		
		return {
			platform: 'vk',
			platform_user_id: userId.toString(),
			access_token: accessToken,
			profile: {
				username: user.screen_name,
				display_name: `${user.first_name} ${user.last_name}`,
				first_name: user.first_name,
				last_name: user.last_name,
				avatar: user.photo_200,
			},
		};
	} catch (error) {
		throw new AuthError(
			AuthErrorCode.OAUTH_ERROR,
			'Ошибка получения данных пользователя VK',
			500
		);
	}
}

// 4. GOOGLE OAuth
export function getGoogleAuthUrl(state: string): string {
	const params = new URLSearchParams({
		client_id: OAuthConfigs.google.clientId,
		redirect_uri: OAuthConfigs.google.redirectUri,
		response_type: 'code',
		scope: 'openid email profile',
		state,
		access_type: 'offline',
		prompt: 'consent',
	});
	
	return `https://accounts.google.com/o/oauth2/v2/auth?${params.toString()}`;
}

export async function getGoogleAccessToken(code: string): Promise<{
	access_token: string;
	refresh_token?: string;
	id_token: string;
}> {
	try {
		const response = await axios.post('https://oauth2.googleapis.com/token', {
			client_id: OAuthConfigs.google.clientId,
			client_secret: OAuthConfigs.google.clientSecret,
			redirect_uri: OAuthConfigs.google.redirectUri,
			code,
			grant_type: 'authorization_code',
		});
		
		return response.data;
	} catch (error) {
		throw new AuthError(
			AuthErrorCode.OAUTH_ERROR,
			'Ошибка получения токена Google',
			500
		);
	}
}

export async function getGoogleUserInfo(accessToken: string): Promise<OAuthProviderData> {
	try {
		const response = await axios.get('https://www.googleapis.com/oauth2/v2/userinfo', {
			headers: {
				Authorization: `Bearer ${accessToken}`,
			},
		});
		
		const user = response.data;
		
		return {
			platform: 'google',
			platform_user_id: user.id,
			access_token: accessToken,
			profile: {
				email: user.email,
				display_name: user.name,
				first_name: user.given_name,
				last_name: user.family_name,
				avatar: user.picture,
			},
		};
	} catch (error) {
		throw new AuthError(
			AuthErrorCode.OAUTH_ERROR,
			'Ошибка получения данных пользователя Google',
			500
		);
	}
}

// 5. УНИВЕРСАЛЬНЫЙ ОБРАБОТЧИК CALLBACK
export async function handleOAuthCallback(
	platform: OAuthPlatform,
	code?: string,
	telegramData?: TelegramAuthData
): Promise<OAuthProviderData> {
	switch (platform) {
		case 'telegram':
			if (!telegramData) {
				throw new AuthError(
					AuthErrorCode.OAUTH_ERROR,
					'Отсутствуют данные Telegram',
					400
				);
			}
			if (!verifyTelegramAuthSimple(telegramData)) {
				throw new AuthError(
					AuthErrorCode.OAUTH_ERROR,
					'Неверные данные Telegram',
					400
				);
			}
			return parseTelegramData(telegramData);
		
		case 'vk':
			if (!code) {
				throw new AuthError(
					AuthErrorCode.OAUTH_ERROR,
					'Отсутствует код VK',
					400
				);
			}
			const vkToken = await getVKAccessToken(code);
			return await getVKUserInfo(vkToken.access_token, vkToken.user_id);
		
		case 'google':
			if (!code) {
				throw new AuthError(
					AuthErrorCode.OAUTH_ERROR,
					'Отсутствует код Google',
					400
				);
			}
			const googleToken = await getGoogleAccessToken(code);
			return await getGoogleUserInfo(googleToken.access_token);
		
		default:
			throw new AuthError(
				AuthErrorCode.OAUTH_ERROR,
				`Неизвестный провайдер: ${platform}`,
				400
			);
	}
}