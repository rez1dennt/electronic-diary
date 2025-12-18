const API_URL = 'http://localhost:3001/api';
import cryptoUtils from "./utils/crypto";

/**
 * Проверка доступности email
 */
export const checkEmailAPI = async (email) => {
	try {
		const requestBody = JSON.stringify({ email });
		
		const response = await fetch(`${API_URL}/auth/check-email`, {
			method: 'POST',
			headers: {
				'Content-Type': 'application/json',
			},
			body: requestBody,
			credentials: 'include'
		});
		
		if (!response.ok) {
			const errorText = await response.text();
			throw new Error(`HTTP error! status: ${response.status}, body: ${errorText}`);
		}
		
		const result = await response.json();
		return result;
		
	} catch (error) {
		console.error('💥 Ошибка в checkEmailAPI:', error);
		return {
			available: false,
			message: 'Ошибка соединения с сервером'
		};
	}
};

// Хеширование пароля (упрощенная версия)
async function hashPassword(password, salt = null) {
	const encoder = new TextEncoder();
	const data = encoder.encode(password + (salt || 'default_salt'));
	const hashBuffer = await crypto.subtle.digest('SHA-256', data);
	const hashArray = Array.from(new Uint8Array(hashBuffer));
	return {
		hash: hashArray.map(b => b.toString(16).padStart(2, '0')).join(''),
		salt: salt || 'default_salt'
	};
}

/**
 * Регистрация нового пользователя
 */
export const registerAPI = async (email, password) => {
	try {
		// Генерируем account key
		const accountKey = cryptoUtils.generateAccountKey();
		// Генерируем соль для пользователя
		const salt = cryptoUtils.generateSalt(email);
		
		// Хешируем пароль
		const passwordHash = await hashPassword(password, salt);
		// Шифруем account key паролем
		const encryptedAccountKey = await cryptoUtils.encryptData(accountKey, password, salt);
		
		const response = await fetch(`${API_URL}/auth/register`, {
			method: 'POST',
			headers: {
				'Content-Type': 'application/json',
			},
			body: JSON.stringify({
				email: email,
				passwordHash: passwordHash.hash,
				encryptedAccountKey: encryptedAccountKey,
				salt: salt
			}),
			credentials: 'include'
		});
		
		const data = await response.json();
		
		if (!response.ok) {
			return {
				success: false,
				message: data.error || 'Ошибка регистрации',
				error: data.error
			};
		}
		
		return {
			success: true,
			account: data.account,
			message: data.message || 'Аккаунт создан успешно'
		};
	} catch (error) {
		console.error('Ошибка регистрации:', error);
		return {
			success: false,
			message: 'Ошибка соединения с сервером'
		};
	}
};

export const getSaltAPI = async (email) => {
	try {
		const response = await fetch(`${API_URL}/auth/get-salt`, {
			method: 'POST',
			headers: {
				'Content-Type': 'application/json',
				'Accept': 'application/json'
			},
			body: JSON.stringify({ email: email.trim() })
		});
		
		if (!response.ok) {
			const errorText = await response.text();
			console.log('❌ Ошибка ответа:', errorText);
			return null;
		}
		
		const data = await response.json();
		
		return data.salt;
		
	} catch (error) {
		console.error('💥 Ошибка в getSaltAPI:', error);
		return null;
	}
};

/**
 * Вход в систему
 */
export const loginAPI = async (email, password) => {
	try {
		const salt = await getSaltAPI(email);
		if (!salt) throw new Error('Пользователь не найден');
		
		const passwordHash = await hashPassword(password, salt);
		
		const response = await fetch(`${API_URL}/auth/login`, {
			method: 'POST',
			headers: {
				'Content-Type': 'application/json',
			},
			body: JSON.stringify({
				email: email,
				passwordHash: passwordHash.hash,
			}),
			credentials: 'include'
		});
		
		const data = await response.json();
		
		if (!response.ok) {
			return {
				success: false,
				error: data.error || 'Ошибка авторизации'
			};
		}
		
		// Сохраняем данные в sessionStorage
		sessionStorage.setItem('account', JSON.stringify(data.account));
		sessionStorage.setItem('userEmail', email);
		sessionStorage.setItem('isLoggedIn', 'true');
		
		return {
			success: true,
			account: data.account,
			isLoggedIn: data.isLoggedIn,
		};
	} catch (error) {
		console.error('Ошибка входа:', error);
		return {
			success: false,
			error: 'Ошибка соединения с сервером'
		};
	}
};

/**
 * Выход из системы
 */
export const logoutAPI = async () => {
	try {
		const response = await fetch(`${API_URL}/auth/logout`, {
			method: 'POST',
			credentials: 'include'
		});
		
		// Очищаем локальное хранилище
		sessionStorage.clear();
		localStorage.removeItem('account');
		localStorage.removeItem('userEmail');
		localStorage.removeItem('isLoggedIn');
		
		return await response.json();
	} catch (error) {
		console.error('Ошибка выхода:', error);
		return { success: false };
	}
};

/**
 * Проверка текущей сессии
 */
export const checkAuthAPI = async () => {
	try {
		const response = await fetch(`${API_URL}/auth/check`, {
			credentials: 'include'
		});
		
		if (!response.ok) {
			return { authenticated: false };
		}
		
		return await response.json();
	} catch  {
		return { authenticated: false };
	}
};

// Экспорт всех функций
export default {
	checkEmailAPI,
	registerAPI,
	getSaltAPI,
	loginAPI,
	logoutAPI,
	checkAuthAPI
};