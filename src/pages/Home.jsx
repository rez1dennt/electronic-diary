

import Grades from "../components/home/grades/grades.jsx";
import Hero from "../components/home/hero/hero.jsx";
import HomeFooter from "../components/home/HomeFooter/HomeFooter.jsx";
import {HomeTimeTable} from "../components/home/HomeTimeTable/HomeTimeTable.jsx";
import HomeWork from "../components/home/HomeWork/HomeWork.jsx";
import Notifications from "../components/home/notifications/notifications.jsx";
import ModalIntegration from "../components/ModalIntegration/ModalIntegration.jsx";
import { Button } from "../components/ui/button/button.jsx";
import { PriorityView } from "../components/ui/PriorityView/PriorityView.jsx";
import { Layout } from "../components/ui/layout/layout.jsx";
import { Text } from "../components/ui/text/text.jsx";
import { ContentView } from "../components/ui/ContentView/ContentView.jsx";
import ModalAbsence from "../components/ModalAbsence/ModalAbsence.jsx";
import { useState } from "react";


const Home = () => {

	const priorityData = [
				{
					title: "Нам кажется, \nВы приболели?",
					tip: "Забота о вас",
					content: <Layout orientation="vertical" className="layout__gap_buttons_vertical">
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

	return (
		<>

			<PriorityView priorityItems={priorityData}/>

			<Layout orientation="vertical" className="page__gap_block">
				<Grades />
				<HomeTimeTable/>
				<HomeWork />
				<Notifications />
				
				<ContentView>
					<Layout orientation="vertical" gap="20px" width="60%">
						<Button variant="border" onClick={openModal}>Я отсуствую</Button>
						<Text dimmed={true} variant="title">Если у вас есть официальный документ подтверждающий ваше отсуствие </Text>
					</Layout>
				</ContentView >
			</Layout>

			<ModalAbsence
			open={isModalOpen}
            onClose={closeModal}
			></ModalAbsence>
		</>
	)
}

export default Home