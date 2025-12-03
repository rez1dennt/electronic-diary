import ModalTimeTable from "../components/Modals/ModalTimeTable/ModalTimeTable.jsx";
import {Button} from "../components/ui/button/button.jsx";
import {ContentView} from "../components/ui/ContentView/ContentView.jsx";
import {Layout} from "../components/ui/layout/layout.jsx";
import {TimeTableBlock} from "../components/TimeTablePage/TimeTableBlock/TimeTableBlock.jsx"
import {TimeTableWeek} from "../components/TimeTablePage/TimeTableWeek/TimeTableWeek.jsx"
import { useState } from "react";



const TimetablePage = () => {
	
	const [isPreviewOpen, setIsPreviewOpen] = useState(false);
	
	const openPreview = () => {
		setIsPreviewOpen(true);
	};
	
	const closePreview = () => {
		setIsPreviewOpen(false);
	};
	
	
	
	return (
		<ContentView orientation = "vertical" marginTop="160px" >
			<Layout marginBottom = "60px"  space_between={true} >
				<Layout  gap="10px">
					<Button variant="transparent">Время пар</Button>
					<Button variant="transparent">Изменения</Button>
				</Layout>
				<Button
					className="TimeTablePage__button"
					style={{width: 'auto'}}
					variant="transparent"
					onClick={openPreview}
				>
					Предпросмотр
				</Button>
			</Layout>
			<TimeTableBlock/>
			<TimeTableWeek/>
			<ModalTimeTable
				open={isPreviewOpen}
				onClose={closePreview}
				className="Preview__Modal"
				
			>
				<TimeTableBlock />
			</ModalTimeTable>
		</ContentView>
	

	
	);
}

export default TimetablePage;