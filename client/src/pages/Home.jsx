import Grades from "../components/home/grades/grades.jsx";
import { HomeTimeTable } from "../components/home/HomeTimeTable/HomeTimeTable.jsx";
import HomeWork from "../components/home/HomeWork/HomeWork.jsx";
import Notifications from "../components/home/notifications/notifications.jsx";
import { ContentView } from "../components/ui/ContentView/ContentView.jsx";


const Home = () => {

	return (
		<>
			<ContentView orientation="vertical" gap="60px">
				
				<Grades />
				
				<HomeTimeTable />
				<HomeWork />
				<Notifications />
			</ContentView>
		
		</>
	);
};

export default Home;
