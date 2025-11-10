import Header from "../components/home/header/header.jsx";
import PersonalCardList from "../components/PersonalAccount/PersonalCardList/PersonalCardList.jsx";
import IntegrationsList from "../components/PersonalAccount/IntegrationList/IntegrationList.jsx";
import SettingsList from "../components/PersonalAccount/SettingsList/SettingsList.jsx";
import {Layout} from "../components/ui/layout/layout.jsx";



const PersonalAccount = () => {
return (
	<>
		<Layout orientation="vertical" gap = "150px">
			<PersonalCardList/>
			<IntegrationsList />
			<SettingsList/>
		</Layout>

	</>
	
)
}

export default  PersonalAccount