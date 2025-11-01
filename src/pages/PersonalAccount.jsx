import Header from "../components/home/header/header.jsx";
import PersonalCardList from "../components/PersonalAccount/PersonalCardList/PersonalCardList.jsx";
import IntegrationsList from "../components/PersonalAccount/IntegrationList/IntegrationList.jsx";
import SettingsList from "../components/PersonalAccount/SettingsList/SettingsList.jsx";



const PersonalAccount = () => {
return (
	<>
		
		<PersonalCardList/>
		<IntegrationsList />
		<SettingsList/>
	</>
	
)
}

export default  PersonalAccount