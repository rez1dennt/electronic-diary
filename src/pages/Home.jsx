import "../components/home/header/header.jsx"

import Grades from "../components/home/grades/grades.jsx";
import Hero from "../components/home/hero/hero.jsx";
import HomeFooter from "../components/home/HomeFooter/HomeFooter.jsx";
import HomeWork from "../components/home/HomeWork/HomeWork.jsx";
import Notifications from "../components/home/notifications/notifications.jsx";
import { useTheme } from "../components/ui/themeContext/themeContext.jsx";
import { Button } from "../components/ui/button/button.jsx";

const Home = () => {
	const { theme } = useTheme();

	return (
		<>
			<p>Текущая тема: {theme}</p>
			<Hero />
			<Grades />
			<HomeWork />
			<Notifications />
			<HomeFooter />
		</>
	)
}

export default Home