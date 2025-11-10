
import {Button} from "../components/ui/button/button.jsx";

import {ContentView} from "../components/ui/ContentView/ContentView.jsx";
import {Layout} from "../components/ui/layout/layout.jsx";
import {TimeTableBlock} from "../components/TimeTablePage/TimeTableBlock/TimeTableBlock.jsx"
import {TimeTableWeek} from "../components/TimeTablePage/TimeTableWeek/TimeTableWeek.jsx"
const TimetablePage = () => {
	return (
		<ContentView orientation = "vertical" marginTop="160px" >
			<Layout marginBottom = "60px"  space_between={true} >
				<Layout  gap="10px">
					<Button variant="transparent">Время пар</Button>
					<Button variant="transparent">Изменения</Button>
				</Layout>
				<Button className= "TimeTablePage__button" style = {{width: 'auto'}}  variant="transparent">
					Предпросмотр
				</Button>
			</Layout>
			<TimeTableBlock/>
			<TimeTableWeek/>
		</ContentView>
	

	
	
	
	);
}

export default TimetablePage;