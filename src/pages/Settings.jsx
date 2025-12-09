import { ContentView } from "../components/ui/ContentView/ContentView.jsx";
import { Layout } from "../components/ui/layout/layout.jsx";
import { useTheme } from "../components/ui/themeContext/themeContext.jsx";

import NotificationsSection from "../components/SettingsPage/NotificationsSection.jsx";
import AppearanceSection from "../components/SettingsPage/AppearanceSection.jsx";
import ExperimentalSection from "../components/SettingsPage/ExperimentalSection.jsx";
import SupportSection from "../components/SettingsPage/SupportSection.jsx";

import "./settingsPage.scss"

const Settings = () => {
	const { theme, setTheme } = useTheme();

	const handleThemeChange = (value) => {
		setTheme(value);
	};

	return (
		<ContentView>
			<Layout orientation="vertical" className="page__gap_block settingsPage">
				<NotificationsSection />
				<AppearanceSection theme={theme} onThemeChange={handleThemeChange} />
				<ExperimentalSection />
				<SupportSection />
			</Layout>
		</ContentView>
	);
};

export default Settings;