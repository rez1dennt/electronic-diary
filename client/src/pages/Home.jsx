import Grades from "../components/home/grades/grades.jsx";
import HomeFooter from "../components/home/HomeFooter/HomeFooter.jsx";
import { HomeTimeTable } from "../components/home/HomeTimeTable/HomeTimeTable.jsx";
import HomeWork from "../components/home/HomeWork/HomeWork.jsx";
import Notifications from "../components/home/notifications/notifications.jsx";
import { ContentView } from "../components/ui/ContentView/ContentView.jsx";
import { CardView } from "../components/ui/CardViewer/cardView.jsx";

const Home = () => {

	const handleOpenAbsence = () => {
		openModal('absence');
	};

	return (
		<>
			<ContentView orientation="vertical" gap="60px">
				
				<Grades />
				
				<HomeTimeTable />
				<HomeWork />
				<Notifications />
				

				<HomeFooter onOpenAbsence={handleOpenAbsence} />
			</ContentView>
		
		</>
	);
};

export default Home;
