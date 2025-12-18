import { useState, useEffect } from 'react';
import { Modal } from '../../ui/ModalView/ModalView.jsx';
import { Layout } from '../../ui/layout/layout';
import { Text } from '../../ui/text/text';
import { Button } from '../../ui/button/button';
import { Input } from '../../ui/Input/Input';
import {
	validatePassword,
	getPasswordStrength,
	prepareRegistrationData,
	saveAccountKey
} from '../../../api/utils/crypto.jsx';

const NicknameRegistrationClaude = ({ open, onClose }) => {
	const [telegramData, setTelegramData] = useState(null);
	const [username, setUsername] = useState('');
	const [password, setPassword] = useState('');
	const [confirmPassword, setConfirmPassword] = useState('');
	const [showPassword, setShowPassword] = useState(false);
	const [loading, setLoading] = useState(false);
	const [error, setError] = useState('');
	const [usernameAvailable, setUsernameAvailable] = useState(null);
	const [checkingUsername, setCheckingUsername] = useState(false);
	
	// Слушаем событие открытия регистрации из модалки авторизации
	useEffect(() => {
		const handleOpenRegistration = (event) => {
			setTelegramData(event.detail.telegramData);
		};
		
		window.addEventListener('openRegistrationModal', handleOpenRegistration);
		return () => window.removeEventListener('openRegistrationModal', handleOpenRegistration);
	}, []);
	
	// Проверка доступности никнейма
	useEffect(() => {
		if (username.length < 3) {
			setUsernameAvailable(null);
			return;
		}
		
		const timer = setTimeout(async () => {
			setCheckingUsername(true);
			try {
				const response = await fetch('/api/auth/check-username', {
					method: 'POST',
					headers: { 'Content-Type': 'application/json' },
					body: JSON.stringify({ username })
				});
				const data = await response.json();
				setUsernameAvailable(data.available);
			} catch (err) {
				console.error('Error checking username:', err);
			} finally {
				setCheckingUsername(false);
			}
		}, 500);
		
		return () => clearTimeout(timer);
	}, [username]);
	
	// Валидация никнейма
	const validateUsername = (value) => {
		if (value.length < 3) return { valid: false, error: 'Минимум 3 символа' };
		if (value.length > 32) return { valid: false, error: 'Максимум 32 символа' };
		if (!/^[a-zA-Z0-9_-]+$/.test(value)) return { valid: false, error: 'Только латиница, цифры, _ и -' };
		if (/^\d/.test(value)) return { valid: false, error: 'Не может начинаться с цифры' };
		return { valid: true };
	};
	
	const passwordStrength = password ? getPasswordStrength(password) : null;
	const passwordValidation = password ? validatePassword(password) : null;
	const usernameValidation = username ? validateUsername(username) : null;
	
	const handleSubmit = async () => {
		setError('');
		
		// Валидация никнейма
		if (!usernameValidation?.valid) {
			setError(usernameValidation?.error || 'Неверный никнейм');
			return;
		}
		
		if (!usernameAvailable) {
			setError('Никнейм недоступен');
			return;
		}
		
		// Валидация пароля
		if (!passwordValidation?.valid) {
			setError(passwordValidation.errors[0]);
			return;
		}
		
		if (password !== confirmPassword) {
			setError('Пароли не совпадают');
			return;
		}
		
		if (!telegramData) {
			setError('Данные Telegram не найдены');
			return;
		}
		
		setLoading(true);
		
		try {
			// Подготовка данных (шифрование на клиенте)
			const registrationData = await prepareRegistrationData(
				username,
				password,
				telegramData
			);
			
			// Отправка на сервер
			const response = await fetch('/api/auth/register/oauth', {
				method: 'POST',
				headers: { 'Content-Type': 'application/json' },
				body: JSON.stringify({
					username: registrationData.username,
					encrypted_account_key: registrationData.encrypted_account_key,
					encrypted_validation: registrationData.encrypted_validation,
					salt: registrationData.salt,
					provider_data: registrationData.provider_data
				})
			});
			
			if (!response.ok) {
				const data = await response.json();
				throw new Error(data.error || 'Ошибка регистрации');
			}
			
			const data = await response.json();
			
			// Сохраняем account_key в localStorage
			saveAccountKey(registrationData.account_key);
			
			// Сохраняем токен
			document.cookie = `auth_token=${data.session.token}; path=/; max-age=2592000`;
			localStorage.setItem('auth_token', data.session.token);
			
			// Перенаправляем на страницу аккаунта
			window.location.href = '/account';
		} catch (err) {
			setError(err.message || 'Ошибка регистрации');
		} finally {
			setLoading(false);
		}
	};
	
	const handleClose = () => {
		setUsername('');
		setPassword('');
		setConfirmPassword('');
		setError('');
		setTelegramData(null);
		onClose();
	};
	
	return (
		<Modal open={open} onClose={handleClose}>
			<Layout orientation="vertical" gap="20px" padding="20px" style={{ maxWidth: '500px' }}>
				<Text variant="header">Завершите регистрацию</Text>
				
				{/* Информация о Telegram */}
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
							<Text variant="small" dimmed>Вы входите через:</Text>
							<Text variant="body">{telegramData.profile.display_name}</Text>
							<Text variant="small" dimmed>Telegram</Text>
						</Layout>
					</Layout>
				)}
				
				{/* Никнейм */}
				<Layout orientation="vertical" gap="10px">
					<Text variant="body">Никнейм</Text>
					<div style={{ position: 'relative' }}>
						<Input
							type="text"
							value={username}
							onChange={(e) => setUsername(e.target.value)}
							placeholder="username123"
							minLength={3}
							maxLength={32}
							pattern="[a-zA-Z0-9_-]+"
						/>
						{checkingUsername && (
							<div style={{
								position: 'absolute',
								right: '10px',
								top: '50%',
								transform: 'translateY(-50%)'
							}}>
								<div style={{
									width: '20px',
									height: '20px',
									border: '2px solid #ccc',
									borderTop: '2px solid #333',
									borderRadius: '50%',
									animation: 'spin 1s linear infinite'
								}}></div>
							</div>
						)}
						{!checkingUsername && usernameAvailable !== null && (
							<div style={{
								position: 'absolute',
								right: '10px',
								top: '50%',
								transform: 'translateY(-50%)',
								fontSize: '20px'
							}}>
								{usernameAvailable ? '✅' : '❌'}
							</div>
						)}
					</div>
					{username && !usernameValidation?.valid && (
						<Text variant="small" style={{ color: 'var(--color-error, #d00)' }}>
							{usernameValidation?.error}
						</Text>
					)}
					<Text variant="small" dimmed>
						Только латиница, цифры, _ и -
					</Text>
				</Layout>
				
				{/* Пароль */}
				<Layout orientation="vertical" gap="10px">
					<Text variant="body">Пароль</Text>
					<div style={{ position: 'relative' }}>
						<Input
							type={showPassword ? 'text' : 'password'}
							value={password}
							onChange={(e) => setPassword(e.target.value)}
							placeholder="••••••••"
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
					
					{/* Индикатор силы пароля */}
					{passwordStrength && (
						<Layout orientation="vertical" gap="5px">
							<Layout orientation="horizontal" gap="10px" alignItems="center">
								<div style={{
									flex: 1,
									height: '8px',
									backgroundColor: '#e0e0e0',
									borderRadius: '4px',
									overflow: 'hidden'
								}}>
									<div style={{
										width: `${passwordStrength.percentage}%`,
										height: '100%',
										backgroundColor: passwordStrength.color,
										transition: 'all 0.3s'
									}}></div>
								</div>
								<Text variant="small" style={{ color: passwordStrength.color }}>
									{passwordStrength.level}
								</Text>
							</Layout>
						</Layout>
					)}
					
					{/* Требования к паролю */}
					{passwordValidation && !passwordValidation.valid && (
						<Layout orientation="vertical" gap="5px">
							{passwordValidation.errors.map((err, idx) => (
								<Text key={idx} variant="small" style={{ color: 'var(--color-error, #d00)' }}>
									• {err}
								</Text>
							))}
						</Layout>
					)}
				</Layout>
				
				{/* Подтверждение пароля */}
				<Layout orientation="vertical" gap="10px">
					<Text variant="body">Подтвердите пароль</Text>
					<Input
						type={showPassword ? 'text' : 'password'}
						value={confirmPassword}
						onChange={(e) => setConfirmPassword(e.target.value)}
						placeholder="••••••••"
					/>
					{confirmPassword && password !== confirmPassword && (
						<Text variant="small" style={{ color: 'var(--color-error, #d00)' }}>
							Пароли не совпадают
						</Text>
					)}
				</Layout>
				
				{/* Предупреждение */}
				<Layout
					orientation="vertical"
					padding="15px"
					gap="10px"
					style={{
						backgroundColor: 'var(--color-warning-bg, #fff3cd)',
						borderRadius: '8px',
						border: '1px solid var(--color-warning, #ffc107)'
					}}
				>
					<Text variant="small">
						⚠️ <strong>Важно:</strong> Ваш пароль используется только для шифрования данных на вашем устройстве. Он никогда не отправляется на сервер. Восстановить доступ можно только через Telegram.
					</Text>
				</Layout>
				
				{/* Ошибка */}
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
				
				{/* Кнопки */}
				<Layout orientation="horizontal" gap="10px">
					<Button
						variant="ghost"
						onClick={handleClose}
						disabled={loading}
						style={{ flex: 1 }}
					>
						Отмена
					</Button>
					<Button
						variant="primary"
						onClick={handleSubmit}
						disabled={
							loading ||
							!usernameAvailable ||
							!passwordValidation?.valid ||
							password !== confirmPassword
						}
						style={{ flex: 1 }}
					>
						{loading ? 'Регистрация...' : 'Зарегистрироваться'}
					</Button>
				</Layout>
			</Layout>
			
			<style>{`
                @keyframes spin {
                    0% { transform: rotate(0deg); }
                    100% { transform: rotate(360deg); }
                }
            `}</style>
		</Modal>
	);
};

export default NicknameRegistrationClaude;