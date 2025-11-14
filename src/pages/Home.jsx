import "../components/home/header/header.jsx"
import {useNavigate} from "react-router-dom";

import Grades from "../components/home/grades/grades.jsx";
import Hero from "../components/home/hero/hero.jsx";
import HomeFooter from "../components/home/HomeFooter/HomeFooter.jsx";
import {HomeTimeTable} from "../components/home/HomeTimeTable/HomeTimeTable.jsx";
import HomeWork from "../components/home/HomeWork/HomeWork.jsx";
import Notifications from "../components/home/notifications/notifications.jsx";
import ModalIntegration from "../components/ModalIntegration/ModalIntegration.jsx";
import {TelegramModal} from "../components/TelegramModal/TelegramModal.jsx";
import { useTheme } from "../components/ui/themeContext/themeContext.jsx";
import { Button } from "../components/ui/button/button.jsx";
import { PriorityView } from "../components/ui/PriorityView/PriorityView.jsx";
import { Layout } from "../components/ui/layout/layout.jsx";
import { Text } from "../components/ui/text/text.jsx";
import { ContentView } from "../components/ui/ContentView/ContentView.jsx";
import ModalAbsence from "../components/ModalAbsence/ModalAbsence.jsx";
import { useState } from "react";


const Home = () => {
	const { theme, toggleTheme } = useTheme();

	const priorityData = [
				{
					title: "Нам кажется, Вы приболели?",
					tip: "Забота о вас",
					content: <Layout orientation="vertical" gap="10px">
						<Button variant="glass" borderRadiusVariant="capsule">Открыть больничный</Button>
						<Button variant="glass" borderRadiusVariant="capsule">Просто отсуствую</Button>
					</Layout>,
					color: "blue"
				},
				{
					title: "Приоритет 2", 
					tip: "Совет 2",
					content: <div>Контент для второго приоритета</div>,
					color: "red"
				}
			];

	const [isModalOpen, setIsModalOpen] = useState(false);
	const openModal = () => setIsModalOpen(true);
    const closeModal = () => setIsModalOpen(false);
	
	const navigate = useNavigate();
	
	const handleSettingsClick = () => {
		navigate('/Settings');
	}
	
	

	return (
		<>

			<PriorityView priorityItems={priorityData}/>

			<Layout orientation="vertical" gap="100px">
				<ContentView marginTop="100px">
					<Layout orientation="vertical" gap="20px">
						<Text variant="display" >Текущая тема: {theme}</Text>
						<Button onClick={toggleTheme}>Сменить тему</Button>
						<Button onClick={handleSettingsClick}  variant="primary" >Открыть настройки(временно)</Button>
						<Button variant="border" onClick={openModal}>Открыть модалку</Button>
					</Layout>
				</ContentView >
				<Grades />
				<HomeTimeTable/>
				<HomeWork />
				<Notifications />
				<HomeFooter/>
			</Layout>

			<ModalAbsence
			open={isModalOpen}
            onClose={closeModal}
			></ModalAbsence>
			
			<ModalIntegration>
				open = {isModalOpen}
				onClose={closeModal}
			</ModalIntegration>
			
	
		</>
	)
}

export default Home