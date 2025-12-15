import { Input } from "../../ui/Input/Input.jsx";
import { Layout } from "../../ui/layout/layout";
import { Button } from "../../ui/button/button.jsx";
import { Text } from "../../ui/text/text";

import { useState, useEffect } from 'react';
import { loginAPI } from "../../../api/auth.jsx";

const ModalSign = ({ navigateTo, email, password, onEmailChange, onPasswordChange }) => {
	const [isLoading, setIsLoading] = useState(false);
	const [error, setError] = useState('');
	const [loginAttempted, setLoginAttempted] = useState(false);
	
	// проверяем, что хотя бы одно поле заполнено
	const isFilled = (email || "").trim() !== "" && (password || "").trim() !== "";
	
	const handleLogin = async () => {
		if (!email || !password) {
			setError('Введите email и пароль');
			return;
		}

		setIsLoading(true);
		setError('');
		setLoginAttempted(true);

		try {
			console.log('🔑 Пытаемся войти с:', email);
			const result = await loginAPI(email, password);
			
			if (result.success) {
				console.log('✅ Успешный вход!');
				// Редирект на главную или другую страницу
				// Например: navigateTo("Dashboard");
				// Или: window.location.href = '/dashboard';
			} else {
				setError(result.error || 'Ошибка входа');
				console.error('❌ Ошибка входа:', result.error);
			}
		} catch (error) {
			console.error('💥 Ошибка при входе:', error);
			setError('Ошибка соединения с сервером');
		} finally {
			setIsLoading(false);
		}
	};

	const handleClick = () => {
		if (!isFilled) {
			// Если оба поля пустые — идем на альтернативный вход
			navigateTo("AlternativeSignIn");
			return;
		}
		
		// Если оба поля заполнены — пытаемся войти
		if (email && password) {
			handleLogin();
		}
	};

	// Автоматический логин при изменении полей (опционально)
	useEffect(() => {
		if (loginAttempted && email && password) {
			const timer = setTimeout(() => {
				handleLogin();
			}, 1000); // Ждем 1 секунду после последнего ввода
			
			return () => clearTimeout(timer);
		}
	}, [email, password]);
	
	return (
		<Layout orientation="vertical" gap="10px">
			
			<Layout orientation="vertical" marginBottom="30px" gap="10px">
				<Input
					variant="display"
					placeholder="ваша@почта"
					type="email"
					value={email || ""}
					onChange={e => {
						onEmailChange && onEmailChange(e.target.value);
						setError(''); // Сбрасываем ошибку при изменении
					}}
					disabled={isLoading}
				/>
				<Input
					variant="display"
					placeholder="пароль"
					type="password"
					value={password || ""}
					onChange={e => {
						onPasswordChange && onPasswordChange(e.target.value);
						setError(''); // Сбрасываем ошибку при изменении
					}}
					disabled={isLoading}
				/>
				
				{error && (
					<Text variant="body" color="var(--color-red)" style={{ marginTop: '10px' }}>
						{error}
					</Text>
				)}
				
				{isLoading && (
					<Text variant="body" color="var(--color-gray)" style={{ marginTop: '10px' }}>
						Вход...
					</Text>
				)}
			</Layout>
			
			<Button
				onClick={handleClick}
				marginBottom="30px"
				variant={isFilled ? "primary" : "glass"}
				disabled={isLoading}
			>
				{isLoading ? "Вход..." : (isFilled ? "Войти" : "Войти другим способом")}
			</Button>
			
			<Layout align="center" orientation="vertical" gap="20px">
				<Text variant="body">Забыли пароль?</Text>
				<Text cursor="pointer" onClick={() => navigateTo("RegisterEmail")} variant="body">
					Создать аккаунт
				</Text>
			</Layout>
		</Layout>
	);
};

export default ModalSign;