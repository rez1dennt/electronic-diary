import ModalTimeTable from "../components/Modals/ModalTimeTable/ModalTimeTable.jsx";
import {Button} from "../components/ui/button/button.jsx";
import {ContentView} from "../components/ui/ContentView/ContentView.jsx";
import {Layout} from "../components/ui/layout/layout.jsx";
import {TimeTableBlock} from "../components/TimeTablePage/TimeTableBlock/TimeTableBlock.jsx"

import { useState } from "react";
import { CardView } from "../components/ui/CardViewer/cardView.jsx";
import { CardLesson } from "../components/ui/card/cardLesson.jsx";
import { Text } from "../components/ui/text/text.jsx";
import { CheckIcon, PlusIcon, ArrowLeftIcon, ArrowRightIcon } from "../components/ui/icons/icons.jsx";
import {useNavigate} from "react-router-dom";

import { TimeTable__ButtonNanoPrefab, ButtonMicroPrefab } from "../components/ui/Prefabs/prefab.buttons.jsx";
import { MetaText } from "../components/ui/TextMeta/TextMeta.jsx";
import { CardLessonPrefab } from "../components/ui/Prefabs/prefab.cards.jsx"


const TimetablePage = () => {
	
	const [isPreviewOpen, setIsPreviewOpen] = useState(false);
	
	const openPreview = () => {
		setIsPreviewOpen(true);
	};
	
	const closePreview = () => {
		setIsPreviewOpen(false);
	};
	
	const navigate = useNavigate();
	const handleBack = () => navigate("/");
	
	return (
		<ContentView orientation = "vertical" isPage={true}
		handleBack = {handleBack}
		mobileTitle={<Text>Расписание</Text>}
		desktopTitle={<Text>Расписание</Text>}
		
		toolsBar={<>
			<ButtonMicroPrefab variant="inverted" borderRadius="capsule" ><ArrowRightIcon></ArrowRightIcon></ButtonMicroPrefab>
		</>}
		
		fabButton={<Button onClick={openPreview} variant="borderBlur" borderRadius="capsule" icon={<PlusIcon></PlusIcon>}>Предпросмотр</Button>}>
			

			<Layout orientation="vertical" className="no-content-view" gap="40px">
				<Layout gap="6px" scroll={true}>
					<TimeTable__ButtonNanoPrefab isChanged={true} day="Пн" date="1 января" />
					<TimeTable__ButtonNanoPrefab day="Вт" date="2 января" />
					<TimeTable__ButtonNanoPrefab disabled={true} day="Ср" date="3 января" />
					<TimeTable__ButtonNanoPrefab day="Чт" date="4 января" />
					<TimeTable__ButtonNanoPrefab day="Пт" date="5 января" />
					<TimeTable__ButtonNanoPrefab day="Сб" date="6 января" />
					<TimeTable__ButtonNanoPrefab day="Вс" date="7 января" />
				</Layout>

				<Layout orientation="vertical" gap="20px" className="no-content-view">
					<Layout gap="5px" className="sticky__scroll">
						<MetaText >8:30 — 9:50</MetaText>
						<MetaText>к первой</MetaText>
					</Layout>

					<CardView orientation="vertical" scroll={true} gap="10px">

						<CardLessonPrefab isActive={true} title="история" tip="лекция" place="1-241" subgroup="первая"/>
						<CardLessonPrefab title="история" tip="лекция" place="1-241" subgroup="первая"/>
						<CardLessonPrefab title="история" tip="лекция" place="1-241" subgroup="первая"/>
						
					</CardView>
				</Layout>
			</Layout>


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