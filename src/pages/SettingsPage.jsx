import {SettingsAppearance} from "../components/SettingsPage/SettingsAppearance/SettingsAppearance.jsx";
import {SettingsExperimental} from "../components/SettingsPage/SettingsExperiment/SettingsExperiment.jsx";
import {SettingsSupport} from "../components/SettingsPage/SettingsSupport/SettingsSupport.jsx";
import {SettingsNotification} from "../components/SettingsPage/SettingsNotification/SettingsNotification.jsx";


export const SettingsPage = () => {
	
	return (
		<>
			<SettingsNotification/>
			<SettingsAppearance/>
			<SettingsExperimental/>
			<SettingsSupport/>
		</>
		

	)
}