import "../components/home/header/header.jsx"

import Grades from "../components/home/grades/grades.jsx";
import Hero from "../components/home/hero/hero.jsx";
import HomeFooter from "../components/home/HomeFooter/HomeFooter.jsx";
import HomeWork from "../components/home/HomeWork/HomeWork.jsx";
import Notifications from "../components/home/notifications/notifications.jsx";
import { useTheme } from "../components/ui/themeContext/themeContext.jsx";
import { Button } from "../components/ui/button/button.jsx";
import { PriorityBase } from "../components/ui/PriorityView/PriorityView.jsx";
import { Layout } from "../components/ui/layout/layout.jsx";
import { Text } from "../components/ui/text/text.jsx";


const Home = () => {
	const { theme, toggleTheme } = useTheme();

	return (
		<>

			<Hero />
			<Text variant="display" >Текущая тема: {theme}</Text>
			<Button onClick={toggleTheme}>Сменить тему</Button>
			<Grades />
			<HomeWork />
			<Notifications />
			<HomeFooter />
		</>
	)
}

export default Home