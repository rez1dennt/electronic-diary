import { Route, BrowserRouter as Router, Routes, } from "react-router-dom";
import "./App.scss";
import AccountPage from "./pages/AccountPage.jsx";

import { AdminPanel } from "./pages/AdminPanel.jsx";
import Home from "./pages/Home.jsx";

import { Navigation } from "./components/ui/Navigation/Navigation.jsx";
import { NotificationsRenderer } from "./components/ui/NotificationView/NotificationRender.jsx";
import { ContextMenuProvider } from "./context/ContextMenuContext.jsx";
import { NotificationProvider } from "./context/NotificationContext.jsx";
import { ScrollProvider } from "./context/ScrollContext.jsx";
import { ThemeProvider } from "./context/ThemeContext.jsx";
import { useScrollRestoration } from "./hook/useScrollRestoration.jsx";
import PersonalAccount from "./pages/PersonalAccount.jsx";
import Settings from "./pages/Settings.jsx";
import SubjectsPage from "./pages/SubjectsPage.jsx";
import TimeTable from "./pages/TimeTable.jsx";

import NavigationDesktop from "./components/ui/NavigationDesktop/NavigationDesktop";
import { useMedia } from './hook/useMedia.jsx';

import { FabContextProvider } from "./context/fabContext.jsx";

const AppContent = () => {
	// Если скролл внутри контейнера с overflow, передай селектор, например '#page-container'
	useScrollRestoration(); // или useScrollRestorationFull("#page-container");

	const isMobile = useMedia('(max-width: 1023px)');
	
	return (
		<NotificationProvider>
			<NotificationsRenderer/>
			<ContextMenuProvider>
				<ThemeProvider>
					<FabContextProvider>
						{isMobile ? <Navigation /> : <NavigationDesktop />}
						<Routes>
							<Route path="/" element={<Home />} />
							<Route path="/settings" element={<Settings />} />
							<Route path="/subjectsPage" element={<SubjectsPage />} />
							<Route path="/PersonalAccount" element={<PersonalAccount />} />
							<Route path="/AccountPage" element={<AccountPage />} />
							<Route path="/AdminPanel" element={<AdminPanel />} />
							<Route path="/timetable" element={<TimeTable />} />
						
						</Routes>
					</FabContextProvider>
				</ThemeProvider>
			</ContextMenuProvider>
		</NotificationProvider>
	);
};

const App = () => (
	<Router>
		<ScrollProvider>
			<AppContent />
		</ScrollProvider>
	</Router>
);

export default App;