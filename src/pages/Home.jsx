import Grades from "../components/home/grades/grades.jsx";
import HomeFooter from "../components/home/HomeFooter/HomeFooter.jsx";
import { HomeTimeTable } from "../components/home/HomeTimeTable/HomeTimeTable.jsx";
import HomeWork from "../components/home/HomeWork/HomeWork.jsx";
import Notifications from "../components/home/notifications/notifications.jsx";
import PrioritySection from "../components/home/PrioritySection.jsx";
import HomeModals from "../components/home/HomeModals.jsx";
import {Button} from "../components/ui/button/button.jsx";
import { ContentView } from "../components/ui/ContentView/ContentView.jsx";
import { Layout } from "../components/ui/layout/layout.jsx";
import { useModal } from "../components/Modals/hookUseModal/hookUseModal.jsx";

const Home = () => {
	const { openModal, activeModal, modalProps, closeModal } = useModal();

	const handleOpenAbsence = () => {
		openModal('absence');
	};
	
	

	return (
		<>
			<ContentView orientation="vertical" gap="var(--gap-content-panel)">
				<Layout orientation="vertical" gap="var(--gap-header-and-content)">
					<PrioritySection onOpenAbsence={handleOpenAbsence} />
				</Layout>

				<Grades />
				<HomeTimeTable />
				<HomeWork />
				<Notifications />

				<HomeFooter onOpenAbsence={handleOpenAbsence} />
			</ContentView>

			<HomeModals activeModal={activeModal} modalProps={modalProps} onClose={closeModal} />
		</>
	);
};

export default Home;
