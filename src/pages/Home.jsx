import "../components/home/header/header.jsx"

import Grades from "../components/home/grades/grades.jsx";
import Hero from "../components/home/hero/hero.jsx";
import HomeFooter from "../components/home/HomeFooter/HomeFooter.jsx";
import HomeWork from "../components/home/HomeWork/HomeWork.jsx";
import Notifications from "../components/home/notifications/notifications.jsx";
import ModalWindowAdsence from "../components/ModalWindowAbsence/mainWindow/mainWindow.jsx";

const Home = () => {
	return (
		<>
			<Hero/>
			<Grades/>
			<HomeWork/>
			<Notifications/>
			<HomeFooter/>
			<ModalWindowAdsence isActive={true}/>
		</>
	)
}

export default Home