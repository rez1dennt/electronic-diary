import "./App.scss";
import { BrowserRouter as Router, Routes, Route, useLocation } from "react-router-dom";

import { AdminPanel } from "./pages/AdminPanel.jsx";
import Home from "./pages/Home.jsx";
import {SettingsPage} from "./pages/SettingsPage.jsx";
import ListOfSubjects from "./pages/SubjectsPage.jsx";
import PersonalAccount from "./pages/PersonalAccount.jsx";
import TimeTable from "./pages/TimeTable.jsx" // ← Добавьте этот импорт
import { ThemeProvider } from "./components/ui/themeContext/themeContext.jsx";
import { Navigation } from "./components/ui/Navigation/Navigation.jsx";
import { ContextMenuProvider } from "./components/ui/ContextMenu/ContextMenuProvider.jsx";

const AppContent = () => {
	const location = useLocation();
	
	// Определяем тему по маршруту
	const isLightTheme = location.pathname === "/subjectsPage";
	const currentTheme = isLightTheme ? "light" : "dark";
	
	return (
		<ContextMenuProvider>
			<ThemeProvider>
				<Navigation />
				
				<Routes>
					<Route path="/" element={<Home />} />
					<Route path="/subjectsPage" element={<ListOfSubjects />} />
					<Route path="/PersonalAccount" element={<PersonalAccount />} />
					<Route path="/AdminPanel" element={<AdminPanel />} />
					<Route path="/timetable" element={<TimeTable />} />
					<Route path="/Settings" element={<SettingsPage />} />
				</Routes>
			
			</ThemeProvider>
		</ContextMenuProvider>
	);
};

const App = () => (
	<Router>
		<AppContent />
	</Router>
);

export default App;