import "../components/home/header/header.jsx"

import Grades from "../components/home/grades/grades.jsx";
import Hero from "../components/home/hero/hero.jsx";
import HomeFooter from "../components/home/HomeFooter/HomeFooter.jsx";
import HomeWork from "../components/home/HomeWork/HomeWork.jsx";
import Notifications from "../components/home/notifications/notifications.jsx";

import * as Icons from "../components/ui/icons/icons.jsx";
import { Button } from "../components/ui/button/button.jsx";

const Home = () => {
	return (
		<>
			<Hero/>
			<Grades/>
			<Button icon={<Icons.SelectIcon size="small"/>} variant="primary" theme="light" disabled={false}>Выбрать</Button>
			<Button  variant="glass" theme="light" disabled={false}>Нажми меня</Button>
			<Button  variant="transparent" theme="light" disabled={false} textColor="blue">Ссылка</Button>
			<Button  variant="primary" theme="light" disabled={true} textColor="blue">не работает</Button>
			<HomeWork/>
			<Notifications/>
			<HomeFooter/>
		</>
	)
}

export default Home