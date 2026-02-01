import { ContentView } from "../components/ui/ContentView/ContentView.jsx";
import { Layout } from "../components/ui/layout/layout.jsx";
import { useTheme } from "../hook/useTheme.jsx";
import { Divider } from "../components/ui/Divider/Divider.jsx";

import NotificationsSection from "../components/SettingsPage/NotificationsSection.jsx";
import AppearanceSection from "../components/SettingsPage/AppearanceSection.jsx";
import ExperimentalSection from "../components/SettingsPage/ExperimentalSection.jsx";
import SupportSection from "../components/SettingsPage/SupportSection.jsx";

import "./settingsPage.scss"

const SettingsPage = () => {
	const { theme, setTheme } = useTheme();

	const handleThemeChange = (value) => {
		setTheme(value);
	};

	return (
		<ContentView orientation="vertical" isPage={true} hasBlur={false}>
			<Layout orientation="vertical" gap="60px">
				<NotificationsSection />
				<Divider/>
				<AppearanceSection theme={theme} onThemeChange={handleThemeChange} />
				<Divider/>
				<ExperimentalSection />
				<Divider/>
				<SupportSection />
			</Layout>
		</ContentView>
	);
};

export default SettingsPage;