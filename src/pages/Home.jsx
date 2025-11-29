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
				<Button
					variant="glass"
					borderRadiusVariant="capsule"
					onClick={() => openModal('absence', { type: 'simple' })}
				>
					Просто отсутствую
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
	
	return (
		<>
			<PriorityView priorityItems={priorityData} />
			<Button onClick={() => openModal('fileName')}>открыть</Button>
			<ModalManager
				activeModal={activeModal}
				modalProps={modalProps}
				onClose={closeModal}
			/>
			
			<Layout orientation="vertical" gap="var(--gap-content-panel)" marginTop="var(--gap-content-panel)">
				<Grades />
				<HomeTimeTable/>
				<HomeWork />
				<Notifications />
			
				<HomeFooter onOpenAbsence={handleOpenAbsence} />
			</Layout>
		</>
	)
}

export default Home