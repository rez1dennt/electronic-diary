import Grades from "../components/home/grades/grades.jsx";
import HomeFooter from "../components/home/HomeFooter/HomeFooter.jsx";
import { HomeTimeTable } from "../components/home/HomeTimeTable/HomeTimeTable.jsx";
import HomeWork from "../components/home/HomeWork/HomeWork.jsx";
import Notifications from "../components/home/notifications/notifications.jsx";
import PrioritySection from "../components/home/PrioritySection.jsx";
import HomeModals from "../components/home/HomeModals.jsx";
import ModalRegistrationIntoApp from "../components/Modals/ModalRegistration/ModalRegistrationIntoApp.jsx";
import {Button} from "../components/ui/button/button.jsx";
import { ContentView } from "../components/ui/ContentView/ContentView.jsx";
import { Layout } from "../components/ui/layout/layout.jsx";
import { useModal } from "../components/Modals/hookUseModal/hookUseModal.jsx";

import ModalAutorizationIntoApp from "../components/Modals/ModalAutorization/ModalAutorizationIntoApp.jsx";
import { useState } from "react";

const Home = () => {
	const { openModal, activeModal, modalProps, closeModal } = useModal();

	const handleOpenAbsence = () => {
		openModal('absence');
	};
	
	const [isAuthModalOpen, setIsAuthModalOpen] = useState(false);
	const [isModalOpen, setIsModalOpen] = useState(false);

	return (
		<>
			<ContentView orientation="vertical" gap="var(--gap-content-panel)">
				<Layout orientation="vertical" gap="var(--gap-header-and-content)">
					<PrioritySection onOpenAbsence={handleOpenAbsence} />
				</Layout>

				<Button onClick={() => setIsAuthModalOpen(true)}>Войти</Button>
				<Button onClick={() => setIsModalOpen(true)}>Открыть модалку</Button>
				
				<Grades />
				<HomeTimeTable />
				<HomeWork />
				<Notifications />
				

				<HomeFooter onOpenAbsence={handleOpenAbsence} />
			</ContentView>

			<HomeModals activeModal={activeModal} modalProps={modalProps} onClose={closeModal} />
			<ModalAutorizationIntoApp open={isAuthModalOpen} onClose={() => setIsAuthModalOpen(false)} ></ModalAutorizationIntoApp>
			<ModalRegistrationIntoApp open={isModalOpen} onClose={() => setIsModalOpen(false)} ></ModalRegistrationIntoApp>
		</>
	);
};

export default Home;
