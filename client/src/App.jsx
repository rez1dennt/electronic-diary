import "./App.scss";
import { BrowserRouter as Router, Routes, Route, } from "react-router-dom";
import AccountPage from "./pages/AccountPage.jsx";

import { AdminPanel } from "./pages/AdminPanel.jsx";
import Home from "./pages/Home.jsx";

import PersonalAccount from "./pages/PersonalAccount.jsx";
import TimeTable from "./pages/TimeTable.jsx"
import { ThemeProvider } from "./components/ui/themeContext/themeContext.jsx";
import { Navigation } from "./components/ui/Navigation/Navigation.jsx";
import { ContextMenuProvider } from "./components/ui/ContextMenu/ContextMenuProvider.jsx";
import Settings from "./pages/Settings.jsx";
import SubjectsPage from "./pages/SubjectsPage.jsx";
import { NotificationProvider } from "./components/ui/NotificationView/NotificationProvider.jsx";
import { NotificationsRenderer } from "./components/ui/NotificationView/NotificationRender.jsx";
import { ScrollProvider } from "./hooks/ScrollContext.jsx";
import {useScrollRestoration} from "./hooks/useScrollRestoration.jsx";

import { useMediaQuery } from './components/ui/mediaHook/mediaHook.jsx';
import NavigationDesktop from "./components/ui/NavigationDesktop/NavigationDesktop";

import { FabContextProvider } from "./components/ui/fabContextProvider/fabContextProvider.jsx";

const AppContent = () => {
	// Если скролл внутри контейнера с overflow, передай селектор, например '#page-container'
	useScrollRestoration(); // или useScrollRestorationFull("#page-container");

	const isMobile = useMediaQuery('(max-width: 1023px)');
	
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