import Grades from "../components/home/grades/grades.jsx";
import HomeFooter from "../components/home/HomeFooter/HomeFooter.jsx";
import {HomeTimeTable} from "../components/home/HomeTimeTable/HomeTimeTable.jsx";
import HomeWork from "../components/home/HomeWork/HomeWork.jsx";
import Notifications from "../components/home/notifications/notifications.jsx";
import {UseModal} from "../components/Modals/hookUseModal/hookUseModal.jsx";
import {ModalManager} from "../components/Modals/ModalManager/ModalManager.jsx";
import {Button} from "../components/ui/button/button.jsx";
import {Layout} from "../components/ui/layout/layout.jsx";
import {PriorityView} from "../components/ui/PriorityView/PriorityView.jsx";
import ModalAutorizationIntoApp from "../components/Modals/ModalAutorization/ModalAutorizationIntoApp.jsx";
import { Text } from "../components/ui/text/text.jsx";

import { useState } from 'react';
import { ContentView } from "../components/ui/ContentView/ContentView.jsx";

const Home = () => {
	const { activeModal, modalProps, openModal, closeModal } = UseModal();
	
	const priorityData = [
		{
			title: "Нам кажется, \nВы приболели?",
			tip: "Забота о вас",
			content: <Layout orientation="vertical" gap="10px">
				<Button
					variant="glass"
					borderRadiusVariant="capsule"
					onClick={() => openModal('absence')}
				>
					Открыть больничный
				</Button>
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
	
	// Функция для открытия модалки отсутствия
	const handleOpenAbsence = () => {
		openModal('absence');
	}

	const [isAuthModalOpen, setIsAuthModalOpen] = useState(false);
	
	return (
		<>	<ContentView orientation="vertical" gap="var(--gap-content-panel)">
				<Layout orientation="vertical" gap="var(--gap-header-and-content)">
					<Text variant="display" noContentView="true" dimmed="true">Важное</Text>
					<PriorityView priorityItems={priorityData} />
				</Layout>
				{/* <Button onClick={() => openModal('loading')}>открыть</Button>*/}
				{/*<Button onClick={() => setIsAuthModalOpen(true)}>open 2</Button> */}
				
				<Grades />
				<HomeTimeTable/>
				<HomeWork />
				<Notifications />
			
				<HomeFooter onOpenAbsence={handleOpenAbsence} />
			</ContentView>

			<ModalManager
				activeModal={activeModal}
				modalProps={modalProps}
				onClose={closeModal}
			/>

			<ModalAutorizationIntoApp open={isAuthModalOpen}
				onClose={() => setIsAuthModalOpen(false)}>
			</ModalAutorizationIntoApp>
		</>
	)
}

export default Home