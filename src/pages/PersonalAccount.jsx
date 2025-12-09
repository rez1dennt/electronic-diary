
import PersonalCardList from "../components/PersonalAccount/PersonalCardList/PersonalCardList.jsx";
import IntegrationsList from "../components/PersonalAccount/IntegrationList/IntegrationList.jsx";
import SettingsList from "../components/PersonalAccount/SettingsList/SettingsList.jsx";
import {Layout} from "../components/ui/layout/layout.jsx";
import { ContentView } from "../components/ui/ContentView/ContentView.jsx";



const PersonalAccount = () => {
return (
	<>
		<ContentView orientation="vertical" gap="var(--gap-content-panel)">
			<PersonalCardList/>
			<IntegrationsList />
			<SettingsList/>
		</ContentView>

	</>
	
)
}

export default  PersonalAccount