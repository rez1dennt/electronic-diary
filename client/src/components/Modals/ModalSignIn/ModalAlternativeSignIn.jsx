import React, { useState, useEffect } from 'react';
import { CardStandart } from "../../ui/card/card.jsx";
import { CardView } from "../../ui/cardView/cardView.jsx";
import { Layout } from "../../ui/layout/layout";
import { Button } from "../../ui/button/button";
import { Text } from "../../ui/text/text";

const ModalAlternativeSignIn = ({ onProviderAuth, onSwitchToPassword }) => {
	const [loading, setLoading] = useState(null);
	const [showTelegramIframe, setShowTelegramIframe] = useState(false);
	const [telegramError, setTelegramError] = useState(null);
	
	// Обработчик успешной авторизации Telegram
	const handleTelegramAuth = async (user) => {
		console.log('✅ Telegram auth received:', user);
		setLoading('telegram');
		
		try {
			// Отправляем данные на сервер
			const response = await fetch('/api/auth/oauth/telegram/callback', {
				method: 'POST',
				headers: {
					'Content-Type': 'application/json',
					'Accept': 'application/json'
				},
				body: JSON.stringify({
					id: user.id,
					first_name: user.first_name,
					last_name: user.last_name || '',
					username: user.username,
					photo_url: user.photo_url,
					auth_date: user.auth_date,
					hash: user.hash
				})
			});
			
			if (!response.ok) {
				throw new Error(`HTTP error! status: ${response.status}`);
			}
			
			const data = await response.json();
			console.log('✅ Telegram auth response:', data);
			
			if (data.needs_registration) {
				// Нужна регистрация
				onProviderAuth({
					platform: 'telegram',
					platform_user_id: user.id.toString(),
					profile: {
						username: user.username,
						display_name: `${user.first_name}${user.last_name ? ' ' + user.last_name : ''}`,
						first_name: user.first_name,
						last_name: user.last_name,
						avatar: user.photo_url,
					}
				}, true);
			} else {
				// Вход выполнен
				if (data.session?.token) {
					localStorage.setItem('auth_token', data.session.token);
				}
				onProviderAuth(data, false);
			}
		} catch (error) {
			console.error('❌ Telegram auth error:', error);
			setTelegramError('Ошибка авторизации через Telegram');
			alert('Ошибка авторизации через Telegram: ' + error.message);
		} finally {
			setLoading(null);
			setShowTelegramIframe(false);
		}
	};
	
	// Инициализация Telegram Login Widget
	useEffect(() => {
		if (!showTelegramIframe) return;
		
		console.log('🟡 Инициализация Telegram Widget...');
		
		// Устанавливаем глобальный callback
		window.onTelegramAuth = (user) => {
			console.log('✅ Telegram auth callback:', user);
			handleTelegramAuth(user);
		};
		
		// Загружаем скрипт Telegram Widget
		const script = document.createElement('script');
		script.src = 'https://telegram.org/js/telegram-widget.js?22';
		script.async = true;
		
		script.onload = () => {
			console.log('✅ Telegram Widget загружен');
		};
		
		script.onerror = (error) => {
			console.error('❌ Ошибка загрузки Telegram Widget:', error);
			setTelegramError('Не удалось загрузить Telegram Widget');
		};
		
		document.body.appendChild(script);
		
		return () => {
			// Очищаем callback при размонтировании
			delete window.onTelegramAuth;
			// Удаляем скрипт
			if (script.parentNode) {
				script.parentNode.removeChild(script);
			}
		};
	}, [showTelegramIframe]);
	
	// Начало OAuth для VK и Google
	const handleOAuthStart = async (platform) => {
		console.log(`🟡 Начинаем OAuth для ${platform}`);
		setLoading(platform);
		setTelegramError(null);
		
		try {
			const response = await fetch(`/api/auth/oauth/${platform}/start`, {
				headers: {
					'Accept': 'application/json'
				}
			});
			
			if (!response.ok) {
				throw new Error(`HTTP error! status: ${response.status}`);
			}
			
			const data = await response.json();
			console.log(`✅ ${platform} auth response:`, data);
			
			if (data.authUrl) {
				// Редирект на страницу авторизации провайдера
				window.location.href = data.authUrl;
			} else {
				throw new Error('Auth URL not provided');
			}
		} catch (error) {
			console.error(`❌ ${platform} auth error:`, error);
			
			// Показываем заглушку для разработки
			if (process.env.NODE_ENV === 'development') {
				alert(`В разработке: ${platform} OAuth\n\nДля тестирования используйте Telegram кнопку выше.`);
			} else {
				alert(`Ошибка авторизации через ${platform}`);
			}
			
			setLoading(null);
		}
	};
	
	// Функция для открытия iframe Telegram
	const openTelegramIframe = () => {
		setShowTelegramIframe(true);
		setTelegramError(null);
	};
	
	// Закрыть iframe
	const closeTelegramIframe = () => {
		setShowTelegramIframe(false);
	};
	
	// Создание URL для iframe Telegram
	const getTelegramIframeUrl = () => {
		// ВАЖНО: Укажите правильный bot_id вашего Telegram бота!
		// Вместо 'journalok_bot' должен быть ID вашего бота (цифровой, а не username)
		// Например: '1234567890'
		
		// Если у вас есть bot username (начинается с @), можно использовать его
		const botUsername = 'journalok_bot'; // Или цифровой ID бота
		
		// Получаем origin текущей страницы
		const origin = window.location.origin;
		
		// Создаем URL для iframe
		return `https://oauth.telegram.org/embed/${botUsername}?origin=${encodeURIComponent(origin)}&size=large&userpic=false&request_access=write`;
	};
	
	// Определяем, что показывать для каждой платформы
	const getPlatformConfig = (platform) => {
		switch (platform) {
			case 'telegram':
				return {
					title: 'Telegram',
					icon: (
						<svg width="24" height="24" viewBox="0 0 24 24" fill="none">
							<path d="M12 2C6.48 2 2 6.48 2 12C2 17.52 6.48 22 12 22C17.52 22 22 17.52 22 12C22 6.48 17.52 2 12 2Z" fill="#0088CC"/>
							<path d="M8.77 13.21L8.1 16.99C8.63 16.99 8.87 16.75 9.15 16.47L11.16 14.56L15.01 17.51C15.7 17.93 16.18 17.73 16.36 16.9L18.91 7.22C19.19 6.16 18.6 5.74 17.94 6.04L5.44 11.16C4.44 11.6 4.45 12.15 5.28 12.41L8.77 13.21Z" fill="white"/>
						</svg>
					),
					color: '#0088CC',
					onClick: openTelegramIframe,
				};
			case 'vk':
				return {
					title: 'VK ID',
					icon: (
						<svg width="24" height="24" viewBox="0 0 24 24" fill="none">
							<path d="M12.785 16.241s.288-.032.436-.194c.136-.149.132-.428.132-.428s-.019-1.307.587-1.5c.597-.189 1.364 1.263 2.177 1.821.615.424 1.083.331 1.083.331l2.177-.03s1.139-.071.599-.967c-.044-.074-.314-.662-1.617-1.871-1.364-1.265-1.181-1.061.462-3.246.999-1.33 1.398-2.141 1.274-2.488-.118-.331-.851-.244-.851-.244l-2.45.015s-.182-.025-.316.056c-.131.079-.215.263-.215.263s-.386 1.028-.9 1.903c-1.084 1.849-1.518 1.947-1.695 1.832-.412-.267-.309-1.073-.309-1.645 0-1.788.271-2.533-.528-2.724-.266-.063-.462-.105-1.143-.112-.874-.009-1.613.003-2.032.208-.279.136-.494.44-.363.457.162.022.529.099.723.364.251.342.242 1.11.242 1.11s.144 2.105-.336 2.365c-.33.179-.782-.186-1.753-1.854-.497-.849-.873-1.789-.873-1.789s-.072-.177-.201-.272c-.157-.115-.376-.152-.376-.152l-2.329.015s-.35.01-.478.162c-.114.135-.009.413-.009.413s1.816 4.25 3.873 6.393c1.885 1.966 4.025 1.836 4.025 1.836h.972z" fill="#0077FF"/>
						</svg>
					),
					color: '#0077FF',
					onClick: () => handleOAuthStart('vk'),
				};
			case 'google':
				return {
					title: 'Google',
					icon: (
						<svg width="24" height="24" viewBox="0 0 24 24">
							<path fill="#4285F4" d="M22.56 12.25c0-.78-.07-1.53-.2-2.25H12v4.26h5.92c-.26 1.37-1.04 2.53-2.21 3.31v2.77h3.57c2.08-1.92 3.28-4.74 3.28-8.09z"/>
							<path fill="#34A853" d="M12 23c2.97 0 5.46-.98 7.28-2.66l-3.57-2.77c-.98.66-2.23 1.06-3.71 1.06-2.86 0-5.29-1.93-6.16-4.53H2.18v2.84C3.99 20.53 7.7 23 12 23z"/>
							<path fill="#FBBC05" d="M5.84 14.09c-.22-.66-.35-1.36-.35-2.09s.13-1.43.35-2.09V7.07H2.18C1.43 8.55 1 10.22 1 12s.43 3.45 1.18 4.93l2.85-2.22.81-.62z"/>
							<path fill="#EA4335" d="M12 5.38c1.62 0 3.06.56 4.21 1.64l3.15-3.15C17.45 2.09 14.97 1 12 1 7.7 1 3.99 3.47 2.18 7.07l3.66 2.84c.87-2.6 3.3-4.53 6.16-4.53z"/>
						</svg>
					),
					color: '#FFFFFF',
					border: true,
					onClick: () => handleOAuthStart('google'),
				};
			default:
				return { title: '', icon: null, color: '' };
		}
	};
	
	const platforms = [
		{ id: 'telegram', config: getPlatformConfig('telegram') },
		{ id: 'vk', config: getPlatformConfig('vk') },
		{ id: 'google', config: getPlatformConfig('google') },
	];
	
	return (
		<Layout orientation="vertical" gap="30px">
			<Text variant="display" style={{ textAlign: 'center' }}>
				Вход в электронный журнал
			</Text>
			
			{/* Если показываем iframe Telegram */}
			{showTelegramIframe ? (
				<div style={{
					width: '100%',
					display: 'flex',
					flexDirection: 'column',
					alignItems: 'center',
					gap: '20px',
					marginBottom: '20px'
				}}>
					<div style={{
						display: 'flex',
						justifyContent: 'space-between',
						alignItems: 'center',
						width: '100%',
						marginBottom: '10px'
					}}>
						<Text variant="h3">Авторизация через Telegram</Text>
						<Button
							onClick={closeTelegramIframe}
							variant="glass"
							style={{ padding: '8px 16px' }}
						>
							✕ Назад
						</Button>
					</div>
					
					<div style={{
						width: '100%',
						height: '450px',
						padding: "50px",
						borderRadius: '12px',
						overflow: 'hidden',
						boxShadow: '0 4px 20px rgba(0, 0, 0, 0.15)',
						position: 'relative',
						border: '1px solid #e0e0e0',
						display: 'flex',
						flexDirection: 'column'
					}}>
						{/* Контейнер для Telegram виджета */}
						<div
							id="telegram-login-container">
							{loading === 'telegram' ? (
									
									<Text variant="body" style={{ color: '#666' }}>
										Загрузка Telegram виджета...
									</Text>
								
							) : (
								<div style={{
									display: 'flex',
									flexDirection: 'column',
									alignItems: 'center',
									gap: '20px'
								}}>
									<Text variant="body" style={{ color: '#666' }}>
										Загрузка Telegram авторизации...
									</Text>
									
									{/* Резервная ссылка если iframe не работает */}
									<a
										href={`https://oauth.telegram.org/auth?bot_id=journalok_bot&origin=${encodeURIComponent(window.location.origin)}&request_access=write`}
										target="_blank"
										rel="noopener noreferrer"
										style={{
											backgroundColor: '#0088CC',
											color: 'white',
											padding: '12px 24px',
											borderRadius: '8px',
											textDecoration: 'none',
										}}
									>
										Открыть авторизацию в новом окне
									</a>
								</div>
							)}
						</div>
						
						{/* IFRAME для Telegram OAuth */}
						<iframe
							src={getTelegramIframeUrl()}
							style={{
								width: '100%',
								height: '100%',
								background : "none",
								padding: "30px"
								
							}}
							title="Telegram Authorization"
							allow="clipboard-write"
							loading="lazy"
							onLoad={() => setLoading(null)}
						/>
					</div>
					
					<Text variant="body" style={{ color: '#666', textAlign: 'center' }}>
						После авторизации в Telegram вы будете автоматически перенаправлены обратно
					</Text>
				</div>
			) : (
				<>
					{/* Кнопки OAuth провайдеров */}
					<CardView align="center" orientation="vertical" gap="10px">
						{platforms.map(({ id, config }) => (
							<Button
								key={id}
								direction="column"
								cursor="pointer"
								onClick={config.onClick}
								disabled={loading === id}
								variant="glass"
							width = "60%">
								
								{id}
							</Button>
						))}
					</CardView>
					
					{telegramError && (
							<Text variant="small">
								⚠️ {telegramError}
							</Text>
					)}
					<Text variant="caption">
						Примечание: Telegram авторизация откроется во встроенном окне
					</Text>
				</>
			)}
			
			{/* Если iframe не показан, показываем остальной контент */}
			{!showTelegramIframe && (
				<Layout orientation="vertical" gap="20px">
					
					<Button
						onClick={onSwitchToPassword}
						variant="glass">
						Войти с паролем
					</Button>
					
				
				
					
					{/* Для новых пользователей */}
					<Text
						variant="body">
						Новый пользователь? Просто войдите через любой OAuth провайдер выше.
					</Text>
				</Layout>
			)}
			
		
		</Layout>
	);
};

export default ModalAlternativeSignIn;