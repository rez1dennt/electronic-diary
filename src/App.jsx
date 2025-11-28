import "./App.scss";
import { BrowserRouter as Router, Routes, Route, useLocation } from "react-router-dom";

import { AdminPanel } from "./pages/AdminPanel.jsx";
import Home from "./pages/Home.jsx";
import ListOfSubjects from "./pages/SubjectsPage.jsx";
import PersonalAccount from "./pages/PersonalAccount.jsx";
import TimeTable from "./pages/TimeTable.jsx" // ← Добавьте этот импорт
import { ThemeProvider } from "./components/ui/themeContext/themeContext.jsx";
import { Navigation } from "./components/ui/Navigation/Navigation.jsx";
import { ContextMenuProvider } from "./components/ui/ContextMenu/ContextMenuProvider.jsx";
import Settings from "./pages/Settings.jsx";
import SubjectsPage from "./pages/SubjectsPage.jsx";
import { NotificationProvider } from "./components/ui/NotificationView/NotificationProvider.jsx";
import { NotificationsRenderer } from "./components/ui/NotificationView/NotificationRender.jsx";

const AppContent = () => {
	
	return (
		<NotificationProvider>
			<NotificationsRenderer/>
			<ContextMenuProvider>
				<ThemeProvider>
					<Navigation />
					
					<Routes>
						<Route path="/" element={<Home />} />
						<Route path="/settings" element={<Settings />} />
						<Route path="/subjectsPage" element={<SubjectsPage />} />
						<Route path="/PersonalAccount" element={<PersonalAccount />} />
						<Route path="/AdminPanel" element={<AdminPanel />} />
						<Route path="/timetable" element={<TimeTable />} /> {/* ← Добавьте этот маршрут */}
					</Routes>
				
				</ThemeProvider>
			</ContextMenuProvider>
		</NotificationProvider>
	);
};

const App = () => (
	<Router>
		<AppContent />
	</Router>
);

export default App;