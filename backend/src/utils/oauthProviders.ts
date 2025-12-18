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

export function verifyTelegramAuth(authData: TelegramAuthData): boolean {
	const { hash, ...data } = authData;
	
	// Создаём строку для проверки
	const checkString = Object.keys(data)
		.sort()
		.map(key => `${key}=${data[key as keyof typeof data]}`)
		.join('\n');
	
	// Создаём секретный ключ из токена бота
	const secretKey = crypto
		.createHash('sha256')
		.update(OAuthConfigs.telegram.botToken)
		.digest();
	
	// Проверяем хэш
	const hmac = crypto
		.createHmac('sha256', secretKey)
		.update(checkString)
		.digest('hex');
	
	return hmac === hash;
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
			if (!verifyTelegramAuth(telegramData)) {
				throw new AuthError(
					AuthErrorCode.OAUTH_ERROR,
					'Неверная подпись Telegram',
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