import { Route, BrowserRouter, Routes } from "react-router-dom";
import { useState, useEffect } from "react"; // ← Добавить импорт
import "./App.scss";

import { Navigation } from "./components/ui/Navigation/Navigation.jsx";
import { NotificationsRenderer } from "./components/ui/NotificationView/NotificationRender.jsx";
import { ContextMenuProvider } from "./context/ContextMenuContext.jsx";
import { NotificationProvider } from "./context/NotificationContext.jsx";
import { ScrollProvider } from "./context/ScrollContext.jsx";
import { ThemeProvider } from "./context/ThemeContext.jsx";
import { useScrollRestoration } from "./hook/useScrollRestoration.jsx";

import NavigationDesktop from "./components/ui/NavigationDesktop/NavigationDesktop";
import { useMedia } from './hook/useMedia.jsx';

import { FabContextProvider } from "./context/fabContext.jsx";
import { AuthProvider } from "./context/AuthContext.jsx";
import Router from "./components/utils/router.jsx";
import { DatabaseManager } from "./components/Plugins/Storage/DatabaseManager.jsx";

const AppContent = () => {
	useScrollRestoration();
	const isMobile = useMedia('(max-width: 1023px)');

	return (
		<ThemeProvider>
			<NotificationProvider>
				<NotificationsRenderer />
				<ContextMenuProvider>
					<FabContextProvider>
						{isMobile ? <Navigation /> : <NavigationDesktop />}
						<Router />
					</FabContextProvider>
				</ContextMenuProvider>
			</NotificationProvider>
		</ThemeProvider>
	);
};

const App = () => {
	const [authChecked, setAuthChecked] = useState(false); // ← убрать const перед App

	useEffect(() => {
		const checkAuth = async () => { // ← нужно обернуть в async функцию
			// Быстрая проверка при запуске
			const token = await DatabaseManager.get("keys", "auth_token") || "-1";

			if (!token || token === '-1') {
				// Очищаем если плохой токен
				await DatabaseManager.delete("keys", "auth_token");
			}

			setAuthChecked(true);
		};

		checkAuth();
	}, []);

	if (!authChecked) {
		return <div>Загрузка приложения...</div>;
	}

	return ( // ← Добавить return
		<BrowserRouter>
			<AuthProvider>
				<ScrollProvider>
					<AppContent />
				</ScrollProvider>
			</AuthProvider>
		</BrowserRouter>
	);
};

export default App;