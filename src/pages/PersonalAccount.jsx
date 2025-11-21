
import PersonalCardList from "../components/PersonalAccount/PersonalCardList/PersonalCardList.jsx";
import IntegrationsList from "../components/PersonalAccount/IntegrationList/IntegrationList.jsx";
import SettingsList from "../components/PersonalAccount/SettingsList/SettingsList.jsx";
import {Layout} from "../components/ui/layout/layout.jsx";



const PersonalAccount = () => {
return (
	<>
		<Layout orientation="vertical" className= "PersonalCard__wrapper" gap="var(--gap-content-panel)">
			<PersonalCardList/>
			<IntegrationsList />
			<SettingsList/>
		</Layout>

	</>
	
)
}

export default  PersonalAccount