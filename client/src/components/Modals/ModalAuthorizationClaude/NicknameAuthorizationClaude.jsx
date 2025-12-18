import { useEffect, useState } from 'react';
import { Modal } from '../../ui/ModalView/ModalView.jsx';
import { Layout } from '../../ui/layout/layout';
import { Text } from '../../ui/text/text';
import { Button } from '../../ui/button/button';
import { Input } from '../../ui/Input/Input';
import { verifyPassword, saveAccountKey } from "../../../api/utils/crypto.jsx"
import NicknameRegistrationClaude from "./NicknameRegistrationClaude.jsx";

const NicknameAuthorizationClaude = ({ open, onClose }) => {
	const [step, setStep] = useState('telegram'); // 'telegram' | 'password'
	const [telegramData, setTelegramData] = useState(null);
	const [password, setPassword] = useState('');
	const [showPassword, setShowPassword] = useState(false);
	const [loading, setLoading] = useState(false);
	const [error, setError] = useState('');
	
	// Инициализация Telegram Widget
	useEffect(() => {
		if (!open || step !== 'telegram') return;
		
		// Очищаем предыдущий виджет
		const container = document.getElementById('telegram-auth-modal');
		if (container) {
			container.innerHTML = '';
		}
		
		// Создаём скрипт Telegram Widget
		const script = document.createElement('script');
		script.src = 'https://telegram.org/js/telegram-widget.js?22';
		script.async = true;
		script.setAttribute('data-telegram-login', 'journalok_bot');
		script.setAttribute('data-size', 'large');
		script.setAttribute('data-radius', '10');
		script.setAttribute('data-onauth', 'onTelegramAuthModal(user)');
		script.setAttribute('data-request-access', 'write');
		
		container?.appendChild(script);
		
		// Глобальный callback для Telegram
		window.onTelegramAuthModal = async (user) => {
			console.log('Telegram auth:', user);
			setLoading(true);
			setError('');
			
			try {
				// Отправляем данные на сервер для проверки
				const response = await fetch('/api/auth/oauth/telegram/callback', {
					method: 'POST',
					headers: { 'Content-Type': 'application/json' },
					body: JSON.stringify(user)
				});
				
				const data = await response.json();
				
				if (!response.ok) {
					throw new Error(data.error || 'Ошибка авторизации');
				}
				
				if (data.needs_registration) {
					// Нужна регистрация - перенаправляем на модалку регистрации
					setTelegramData({
						platform: 'telegram',
						platform_user_id: user.id.toString(),
						profile: {
							username: user.username,
							display_name: `${user.first_name}${user.last_name ? ' ' + user.last_name : ''}`,
							first_name: user.first_name,
							last_name: user.last_name,
							avatar: user.photo_url,
						}
					});
					
					// Закрываем модалку авторизации и открываем регистрацию
					onClose();
					// Вызываем событие для открытия модалки регистрации
					window.dispatchEvent(new CustomEvent('openRegistrationModal', {
						detail: { telegramData: {
								platform: 'telegram',
								platform_user_id: user.id.toString(),
								profile: {
									username: user.username,
									display_name: `${user.first_name}${user.last_name ? ' ' + user.last_name : ''}`,
									first_name: user.first_name,
									last_name: user.last_name,
									avatar: user.photo_url,
								}
							}}
					}));
				} else {
					// Аккаунт найден - нужно ввести пароль
					setTelegramData(data.account);
					setStep('password');
				}
			} catch (error) {
				console.error('Telegram auth error:', error);
				setError(error.message || 'Ошибка авторизации через Telegram');
			} finally {
				setLoading(false);
			}
		};
		
		return () => {
			delete window.onTelegramAuthModal;
			if (container) {
				container.innerHTML = '';
			}
		};
	}, [open, step, onClose]);
	
	// Обработка входа по паролю
	const handlePasswordLogin = async () => {
		if (!password) {
			setError('Введите пароль');
			return;
		}
		
		setLoading(true);
		setError('');
		
		try {
			// Проверяем пароль локально
			const isValid = await verifyPassword(
				password,
				telegramData.encrypted_validation,
				telegramData.salt
			);
			
			if (!isValid) {
				throw new Error('Неверный пароль');
			}
			
			// Расшифровываем account_key
			const { decryptData } = await import('../../../api/utils/crypto.jsx');
			const accountKey = await decryptData(
				telegramData.encrypted_account_key,
				password,
				telegramData.salt
			);
			
			// Сохраняем в localStorage
			saveAccountKey(accountKey);
			
			// Подтверждаем вход на сервере
			const response = await fetch('/api/auth/login/confirm', {
				method: 'POST',
				headers: { 'Content-Type': 'application/json' },
				body: JSON.stringify({
					account_uid: telegramData.account_uid,
					validation_success: true
				})
			});
			
			if (!response.ok) {
				throw new Error('Ошибка подтверждения входа');
			}
			
			const data = await response.json();
			
			// Сохраняем токен в cookies/localStorage
			document.cookie = `auth_token=${data.session.token}; path=/; max-age=2592000`; // 30 дней
			localStorage.setItem('auth_token', data.session.token);
			
			// Перенаправляем на страницу аккаунта
			window.location.href = '/account';
		} catch (error) {
			console.error('Password login error:', error);
			setError(error.message || 'Ошибка входа');
		} finally {
			setLoading(false);
		}
	};
	
	// Сброс состояния при закрытии
	const handleClose = () => {
		setStep('telegram');
		setTelegramData(null);
		setPassword('');
		setError('');
		onClose();
	};
	return (
		<>
		<Modal open={open} onClose={handleClose}>
			<Layout orientation="vertical" gap="20px" padding="20px">
				{step === 'telegram' && (
					<>
						<Text variant="header">Вход через Telegram</Text>
						
						<Layout orientation="vertical" gap="15px" alignItems="center">
							<Text variant="body" dimmed style={{ textAlign: 'center' }}>
								Нажмите кнопку ниже для входа через Telegram
							</Text>
							
							<div id="telegram-auth-modal" style={{
								display: 'flex',
								justifyContent: 'center',
								minHeight: '50px'
							}}></div>
							
							{error && (
								<Layout
									orientation="vertical"
									padding="10px 15px"
									style={{
										backgroundColor: 'var(--color-error-bg, #fee)',
										borderRadius: '8px',
										width: '100%'
									}}
								>
									<Text variant="small" style={{ color: 'var(--color-error, #d00)' }}>
										{error}
									</Text>
								</Layout>
							)}
							
							<Layout
								orientation="vertical"
								padding="15px"
								gap="10px"
								style={{
									backgroundColor: 'var(--color-bg-secondary, #f5f5f5)',
									borderRadius: '8px',
									width: '100%'
								}}
							>
								<Text variant="small" dimmed>
									🔒 <strong>Безопасность:</strong>
								</Text>
								<Text variant="small" dimmed>
									После входа через Telegram вам нужно будет ввести пароль для расшифровки данных.
								</Text>
							</Layout>
						</Layout>
					</>
				)}
				
				{step === 'password' && (
					<>
						<Text variant="header">Введите пароль</Text>
						
						{telegramData?.profile && (
							<Layout
								orientation="horizontal"
								gap="15px"
								alignItems="center"
								padding="15px"
								style={{
									backgroundColor: 'var(--color-bg-secondary, #f5f5f5)',
									borderRadius: '8px'
								}}
							>
								{telegramData.profile.avatar && (
									<img
										src={telegramData.profile.avatar}
										alt="Avatar"
										style={{
											width: '48px',
											height: '48px',
											borderRadius: '50%'
										}}
									/>
								)}
								<Layout orientation="vertical" gap="5px">
									<Text variant="body">{telegramData.profile.display_name}</Text>
									<Text variant="small" dimmed>@{telegramData.username}</Text>
								</Layout>
							</Layout>
						)}
						
						<Layout orientation="vertical" gap="10px">
							<Text variant="body">Пароль</Text>
							<div style={{ position: 'relative' }}>
								<Input
									type={showPassword ? 'text' : 'password'}
									value={password}
									onChange={(e) => setPassword(e.target.value)}
									placeholder="••••••••"
									onKeyPress={(e) => e.key === 'Enter' && handlePasswordLogin()}
									style={{ paddingRight: '40px' }}
								/>
								<button
									type="button"
									onClick={() => setShowPassword(!showPassword)}
									style={{
										position: 'absolute',
										right: '10px',
										top: '50%',
										transform: 'translateY(-50%)',
										background: 'none',
										border: 'none',
										cursor: 'pointer',
										fontSize: '18px'
									}}
								>
									{showPassword ? '👁️' : '👁️‍🗨️'}
								</button>
							</div>
						</Layout>
						
						{error && (
							<Layout
								orientation="vertical"
								padding="10px 15px"
								style={{
									backgroundColor: 'var(--color-error-bg, #fee)',
									borderRadius: '8px'
								}}
							>
								<Text variant="small" style={{ color: 'var(--color-error, #d00)' }}>
									{error}
								</Text>
							</Layout>
						)}
						
						<Layout orientation="horizontal" gap="10px">
							<Button
								variant="ghost"
								onClick={() => setStep('telegram')}
								disabled={loading}
								style={{ flex: 1 }}
							>
								Назад
							</Button>
							<Button
								variant="primary"
								onClick={handlePasswordLogin}
								disabled={loading || !password}
								style={{ flex: 1 }}
							>
								{loading ? 'Вход...' : 'Войти'}
							</Button>
						</Layout>
						
						<Text variant="small" dimmed style={{ textAlign: 'center' }}>
							💡 Забыли пароль? Обратитесь к администратору
						</Text>
					</>
				)}
			</Layout>
		</Modal>
	
		
		</>
	
	);
};

export default NicknameAuthorizationClaude;