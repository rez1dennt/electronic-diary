
import PersonalCardList from "../components/ModeratorPage/PersonalCardList/PersonalCardList.jsx";
import IntegrationsList from "../components/ModeratorPage/IntegrationList/IntegrationList.jsx";
import SettingsList from "../components/ModeratorPage/SettingsList/SettingsList.jsx";
import {Layout} from "../components/ui/layout/layout.jsx";
import { ContentView } from "../components/ui/ContentView/ContentView.jsx";



const ModeratorPage = () => {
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

export default  ModeratorPage