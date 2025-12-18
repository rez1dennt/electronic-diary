// ============================================
// REACT HOOK ДЛЯ УПРАВЛЕНИЯ АУТЕНТИФИКАЦИЕЙ
// ============================================

import { useState, useEffect, useCallback } from 'react';
import { hasAccountKey, getAccountKey, clearAccountKey } from '../api/utils/crypto.jsx';

/**
 * Хук для работы с аутентификацией
 *
 * @returns {Object} Объект с данными и методами аутентификации
 *
 * @example
 * const { loading, authenticated, account, logout, checkAuth } = useAuth();
 *
 * if (loading) return <Loader />;
 * if (!authenticated) return <Login />;
 * return <Dashboard user={account} />;
 */
export function useAuth() {
	const [loading, setLoading] = useState(true);
	const [authenticated, setAuthenticated] = useState(false);
	const [account, setAccount] = useState(null);
	const [error, setError] = useState(null);
	
	/**
	 * Получить токен из localStorage или cookies
	 */
	const getToken = useCallback(() => {
		// Сначала проверяем localStorage
		let token = localStorage.getItem('auth_token');
		
		// Если нет в localStorage, проверяем cookies
		if (!token) {
			const cookieValue = document.cookie
				.split('; ')
				.find(row => row.startsWith('auth_token='))
				?.split('=')[1];
			token = cookieValue;
		}
		
		return token;
	}, []);
	
	/**
	 * Проверка аутентификации
	 */
	const checkAuth = useCallback(async () => {
		setLoading(true);
		setError(null);
		
		try {
			const token = getToken();
			
			// Нет токена или account_key - не авторизован
			if (!token || !hasAccountKey()) {
				setAuthenticated(false);
				setAccount(null);
				setLoading(false);
				return false;
			}
			
			// Проверяем валидность токена на сервере
			const response = await fetch('/api/auth/session', {
				headers: {
					'Authorization': `Bearer ${token}`
				}
			});
			
			if (!response.ok) {
				// Токен невалидный - очищаем
				clearAccountKey();
				localStorage.removeItem('auth_token');
				document.cookie = 'auth_token=; path=/; max-age=0';
				
				setAuthenticated(false);
				setAccount(null);
				return false;
			}
			
			// Токен валидный - получаем данные
			const data = await response.json();
			setAccount(data.account);
			setAuthenticated(true);
			return true;
			
		} catch (err) {
			console.error('Auth check error:', err);
			setError(err.message);
			setAuthenticated(false);
			setAccount(null);
			return false;
		} finally {
			setLoading(false);
		}
	}, [getToken]);
	
	/**
	 * Выход из системы
	 */
	const logout = useCallback(async () => {
		try {
			const token = getToken();
			
			if (token) {
				// Уведомляем сервер о выходе
				await fetch('/api/auth/logout', {
					method: 'POST',
					headers: {
						'Authorization': `Bearer ${token}`
					}
				});
			}
		} catch (err) {
			console.error('Logout error:', err);
		} finally {
			// Очищаем локальные данные в любом случае
			clearAccountKey();
			localStorage.removeItem('auth_token');
			document.cookie = 'auth_token=; path=/; max-age=0';
			
			setAuthenticated(false);
			setAccount(null);
		}
	}, [getToken]);
	
	/**
	 * Обновить данные аккаунта
	 */
	const refreshAccount = useCallback(async () => {
		const token = getToken();
		
		if (!token) return;
		
		try {
			const response = await fetch('/api/auth/session', {
				headers: {
					'Authorization': `Bearer ${token}`
				}
			});
			
			if (response.ok) {
				const data = await response.json();
				setAccount(data.account);
			}
		} catch (err) {
			console.error('Refresh account error:', err);
		}
	}, [getToken]);
	
	/**
	 * Проверка при монтировании компонента
	 */
	useEffect(() => {
		checkAuth();
	}, [checkAuth]);
	
	return {
		loading,
		authenticated,
		account,
		error,
		logout,
		checkAuth,
		refreshAccount,
		token: getToken(),
		accountKey: getAccountKey(),
	};
}

/**
 * Хук для защиты маршрутов
 *
 * @param {string} redirectTo - URL для редиректа если не авторизован
 * @returns {Object} Объект с данными аутентификации
 *
 * @example
 * const ProtectedPage = () => {
 *     const { loading, authenticated, account } = useRequireAuth('/');
 *
 *     if (loading) return <Loader />;
 *     // Если не авторизован, произойдёт автоматический редирект
 *     return <Dashboard user={account} />;
 * };
 */
export function useRequireAuth(redirectTo = '/') {
	const auth = useAuth();
	const [shouldRedirect, setShouldRedirect] = useState(false);
	
	useEffect(() => {
		if (!auth.loading && !auth.authenticated) {
			setShouldRedirect(true);
		}
	}, [auth.loading, auth.authenticated]);
	
	useEffect(() => {
		if (shouldRedirect) {
			window.location.href = redirectTo;
		}
	}, [shouldRedirect, redirectTo]);
	
	return auth;
}

/**
 * Хук для работы с защищёнными API запросами
 *
 * @returns {Function} Функция для выполнения защищённых запросов
 *
 * @example
 * const api = useAuthApi();
 *
 * const loadGroups = async () => {
 *     const data = await api('/api/groups');
 *     setGroups(data.groups);
 * };
 */
export function useAuthApi() {
	const { token, authenticated } = useAuth();
	
	const authFetch = useCallback(async (url, options = {}) => {
		if (!authenticated || !token) {
			throw new Error('Not authenticated');
		}
		
		const headers = {
			'Content-Type': 'application/json',
			'Authorization': `Bearer ${token}`,
			...options.headers,
		};
		
		const response = await fetch(url, {
			...options,
			headers,
		});
		
		if (!response.ok) {
			if (response.status === 401) {
				// Токен истёк - очищаем и перенаправляем
				clearAccountKey();
				localStorage.removeItem('auth_token');
				window.location.href = '/';
				throw new Error('Session expired');
			}
			
			const error = await response.json().catch(() => ({ error: 'Request failed' }));
			throw new Error(error.error || 'Request failed');
		}
		
		return response.json();
	}, [token, authenticated]);
	
	return authFetch;
}

/**
 * Хук для проверки конкретного провайдера
 *
 * @param {string} platform - Название платформы ('telegram', 'vk', 'google')
 * @returns {boolean} Привязан ли провайдер
 *
 * @example
 * const hasTelegram = useHasProvider('telegram');
 * if (!hasTelegram) {
 *     return <Button>Привязать Telegram</Button>;
 * }
 */
export function useHasProvider(platform) {
	const { account } = useAuth();
	
	if (!account || !account.providers) return false;
	
	return account.providers.some(p => p.platform === platform);
}

/**
 * Хук для получения количества доступных слотов провайдеров
 *
 * @returns {Object} Информация о провайдерах
 *
 * @example
 * const { current, max, canAdd } = useProviderSlots();
 * if (canAdd) {
 *     return <Button>Добавить провайдер</Button>;
 * }
 */
export function useProviderSlots() {
	const { account } = useAuth();
	
	const MAX_PROVIDERS = 3;
	const current = account?.providers?.length || 0;
	
	return {
		current,
		max: MAX_PROVIDERS,
		canAdd: current < MAX_PROVIDERS,
		remaining: MAX_PROVIDERS - current,
	};
}

// Экспорт для удобства
export default useAuth;