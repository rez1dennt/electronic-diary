import {FileNameModal} from "../components/Modals/FileNameModal/FileNameModal.jsx";
import {FileNotFoundModal} from "../components/Modals/FileNotFoundModal/FileNotFoundModal.jsx"; // Добавь импорт
import Grades from "../components/home/grades/grades.jsx";
import HomeFooter from "../components/home/HomeFooter/HomeFooter.jsx";
import {HomeTimeTable} from "../components/home/HomeTimeTable/HomeTimeTable.jsx";
import HomeWork from "../components/home/HomeWork/HomeWork.jsx";
import Notifications from "../components/home/notifications/notifications.jsx";
import {LoadingModal} from "../components/Modals/LoadingModal/LoadingModal.jsx";
import { Button } from "../components/ui/button/button.jsx";
import { PriorityView } from "../components/ui/PriorityView/PriorityView.jsx";
import { Layout } from "../components/ui/layout/layout.jsx";
import ModalAbsence from "../components/Modals/ModalAbsence/ModalAbsence.jsx";
import { useState } from "react";
import { AccountErrorModal } from "../components/Modals/AccountErrorModal/AccountErrorModal.jsx";
import { RequestSentModal } from "../components/Modals/RequestSentModal/RequestSentModal.jsx";


const Home = () => {
	const priorityData = [
		{
			title: "Нам кажется, \nВы приболели?",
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
	
	const [isFileNameModalOpen, setIsFileNameModalOpen] = useState(false);
	const openFileNameModal = () => setIsFileNameModalOpen(true);
	const closeFileNameModal = () => setIsFileNameModalOpen(false);
	
	// Добавь стейт для FileNotFoundModal
	const [isFileNotFoundModalOpen, setIsFileNotFoundModalOpen] = useState(false);
	const openFileNotFoundModal = () => setIsFileNotFoundModalOpen(true);
	const closeFileNotFoundModal = () => setIsFileNotFoundModalOpen(false);
	
	const [isAccountErrorOpen, setIsAccountErrorOpen] = useState(false);
	const [isRequestSentOpen, setIsRequestSentOpen] = useState(false);
	const [isLoading, setIsLoading] = useState(false);
	

	
	
	
	return (
		<>
			<PriorityView priorityItems={priorityData} />
			

			
	
			
			<Layout orientation="vertical" gap="var(--gap-content-panel)" marginTop="var(--gap-content-panel)">
				<Grades />
				<HomeTimeTable/>
				<HomeWork />
				<Notifications />
				<HomeFooter open={openModal}/>
			</Layout>
			
			<ModalAbsence
				open={isModalOpen}
				onClose={closeModal}
			/>
		</>
	)
}

export default Home