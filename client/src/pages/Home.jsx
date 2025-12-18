import { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import Grades from "../components/home/grades/grades.jsx";
import HomeFooter from "../components/home/HomeFooter/HomeFooter.jsx";
import { HomeTimeTable } from "../components/home/HomeTimeTable/HomeTimeTable.jsx";
import HomeWork from "../components/home/HomeWork/HomeWork.jsx";
import Notifications from "../components/home/notifications/notifications.jsx";
import PrioritySection from "../components/home/PrioritySection.jsx";
import HomeModals from "../components/home/HomeModals.jsx";
import NicknameAuthorizationClaude from "../components/Modals/ModalAuthorizationClaude/NicknameAuthorizationClaude.jsx";
import NicknameRegistrationClaude from "../components/Modals/ModalAuthorizationClaude/NicknameRegistrationClaude.jsx";

import { Button } from "../components/ui/button/button.jsx";
import { ContentView } from "../components/ui/ContentView/ContentView.jsx";
import { Layout } from "../components/ui/layout/layout.jsx";
import { Text } from "../components/ui/text/text.jsx";
import { useModal } from "../components/Modals/hookUseModal/hookUseModal.jsx";
import { hasAccountKey } from "../api/utils/crypto.jsx";

const Home = () => {
	const navigate = useNavigate();
	const { openModal, activeModal, modalProps, closeModal } = useModal();
	
	const [isAuthModalOpen, setIsAuthModalOpen] = useState(false);
	const [isRegistrationModalOpen, setIsRegistrationModalOpen] = useState(false);
	const [isAuthenticated, setIsAuthenticated] = useState(false);
	const [checkingAuth, setCheckingAuth] = useState(true);
	
	// Проверка авторизации при загрузке
	useEffect(() => {
		checkAuthentication();
	}, []);
	
	// Слушаем событие открытия модалки регистрации
	useEffect(() => {
		const handleOpenRegistration = () => {
			setIsAuthModalOpen(false);
			setIsRegistrationModalOpen(true);
		};
		
		window.addEventListener('openRegistrationModal', handleOpenRegistration);
		return () => window.removeEventListener('openRegistrationModal', handleOpenRegistration);
	}, []);
	
	const checkAuthentication = async () => {
		try {
			const token = localStorage.getItem('auth_token') ||
				document.cookie.split('; ').find(row => row.startsWith('auth_token='))?.split('=')[1];
			
			if (!token || !hasAccountKey()) {
				setIsAuthenticated(false);
				setCheckingAuth(false);
				return;
			}
			
			// Проверяем валидность токена
			const response = await fetch('/api/auth/session', {
				headers: { 'Authorization': `Bearer ${token}` }
			});
			
			if (response.ok) {
				setIsAuthenticated(true);
				// Если авторизован, можно перенаправить на /account
				// navigate('/account');
			} else {
				setIsAuthenticated(false);
				// Токен невалидный - очищаем
				localStorage.removeItem('auth_token');
				document.cookie = 'auth_token=; path=/; max-age=0';
			}
		} catch (err) {
			console.error('Auth check error:', err);
			setIsAuthenticated(false);
		} finally {
			setCheckingAuth(false);
		}
	};
	
	const handleOpenAbsence = () => {
		openModal('absence');
	};
	
	const handleLogin = () => {
		if (isAuthenticated) {
			navigate('/account');
		} else {
			setIsAuthModalOpen(true);
		}
	};
	
	if (checkingAuth) {
		return (
			<ContentView orientation="vertical">
				<Layout orientation="vertical" alignItems="center" justifyContent="center" style={{ minHeight: '50vh' }}>
					<Text variant="body" dimmed>Загрузка...</Text>
				</Layout>
			</ContentView>
		);
	}
	
	return (
		<>
			<ContentView orientation="vertical" gap="var(--gap-content-panel)">
				<Layout orientation="vertical" gap="var(--gap-header-and-content)">
					<PrioritySection onOpenAbsence={handleOpenAbsence} />
				</Layout>
				
				{/* Кнопка входа/аккаунта */}
				<Layout orientation="horizontal" gap="10px">
					<Button onClick={handleLogin} variant={isAuthenticated ? "primary" : "outlined"}>
						{isAuthenticated ? '👤 Мой аккаунт' : '🔐 Войти через Telegram'}
					</Button>
					
					{!isAuthenticated && (
						<Text variant="small" dimmed style={{ alignSelf: 'center' }}>
							Войдите для доступа к группам и оценкам
						</Text>
					)}
				</Layout>
				
				{isAuthenticated ? (
					<>
						{/* Контент для авторизованных пользователей */}
						<Grades />
						<HomeTimeTable />
						<HomeWork />
						<Notifications />
					</>
				) : (
					<>
						{/* Контент для неавторизованных пользователей */}
						<Layout orientation="vertical" gap="20px" padding="20px" style={{
							backgroundColor: 'var(--color-bg-secondary, #f5f5f5)',
							borderRadius: '12px'
						}}>
							<Text variant="header">Добро пожаловать в Электронный Журнал</Text>
							<Text variant="body" dimmed>
								Войдите через Telegram, чтобы получить доступ к:
							</Text>
							<Layout orientation="vertical" gap="10px">
								<Text variant="body">✓ Вашим оценкам и успеваемости</Text>
								<Text variant="body">✓ Расписанию занятий</Text>
								<Text variant="body">✓ Домашним заданиям</Text>
								<Text variant="body">✓ Уведомлениям о новых оценках</Text>
							</Layout>
							<Button onClick={() => setIsAuthModalOpen(true)} variant="primary">
								Войти через Telegram
							</Button>
						</Layout>
						
						{/* Демо-контент */}
						<Layout orientation="vertical" gap="10px">
							<Text variant="small" dimmed>Предварительный просмотр (требуется вход):</Text>
							<div style={{ opacity: 0.5, pointerEvents: 'none' }}>
								<Grades />
							</div>
						</Layout>
					</>
				)}
				
				<HomeFooter onOpenAbsence={handleOpenAbsence} />
			</ContentView>
			
			{/* Модалки */}
			<HomeModals
				activeModal={activeModal}
				modalProps={modalProps}
				onClose={closeModal}
			/>
			
			<NicknameAuthorizationClaude
				open={isAuthModalOpen}
				onClose={() => setIsAuthModalOpen(false)}
			/>
			
			<NicknameRegistrationClaude
				open={isRegistrationModalOpen}
				onClose={() => setIsRegistrationModalOpen(false)}
			/>
		</>
	);
};

export default Home;