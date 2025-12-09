import ModalTimeTable from "../components/Modals/ModalTimeTable/ModalTimeTable.jsx";
import {Button} from "../components/ui/button/button.jsx";
import {ContentView} from "../components/ui/ContentView/ContentView.jsx";
import {Layout} from "../components/ui/layout/layout.jsx";
import {TimeTableBlock} from "../components/TimeTablePage/TimeTableBlock/TimeTableBlock.jsx"

import { useState } from "react";
import { CardView } from "../components/ui/cardView/cardView.jsx";
import { CardLesson } from "../components/ui/card/cardLesson.jsx";
import { Text } from "../components/ui/text/text.jsx";
import { CheckIcon, PlusIcon, ArrowLeftIcon } from "../components/ui/icons/icons.jsx";
import {useNavigate} from "react-router-dom";


const TimetablePage = () => {
	
	const [isPreviewOpen, setIsPreviewOpen] = useState(false);
	
	const openPreview = () => {
		setIsPreviewOpen(true);
	};
	
	const closePreview = () => {
		setIsPreviewOpen(false);
	};
	
	const navigate = useNavigate();
	const handleBack = () => navigate("/PersonalAccount");
	
	return (
		<ContentView orientation = "vertical" isPage={true}
		editBar={<>
			<Button onClick={handleBack} variant="borderBlur" borderRadius="capsule" icon={<ArrowLeftIcon/>}></Button>
			<Button variant="borderBlur" borderRadius="capsule" icon={<CheckIcon></CheckIcon>}></Button>
		</>}
		
		toolsBar={<>
			<Button variant="borderBlur" borderRadius="capsule" icon={<PlusIcon></PlusIcon>}>Изменения</Button>
			<Button variant="borderBlur" borderRadius="capsule" >Шаблон пар</Button>
		</>}
		
		fabButton={<Button onClick={openPreview} variant="borderBlur" borderRadius="capsule" icon={<PlusIcon></PlusIcon>}>Предпросмотр</Button>}>
			

			<Layout orientation="vertical" gap="15px">
				<Layout orientation="vertical" className="lessonAndTime">
					<Text variant="body" dimmed={true}>Ко 2-ой паре</Text>
					<Text className="miniCapsule" variant="body-large">10:00 — 11:20</Text>
				</Layout>

				<CardView orientation="vertical" className="cardsSchedule">
					<CardLesson
						room="1 корпус, 302 кабинет"
						type="Практика"
						subject="Основы программирования и алгоритмов"
						subgroup="1 п/г"
						active={true}
					/>

					<CardLesson
						room="1 корпус, 133 кабинет"
						type="Практика"
						subject="Информационные технологии"
						subgroup="2 п/г"
					/>
				</CardView>

				<Layout orientation="vertical" className="lessonAndTime">
					<Text variant="body" dimmed={true}>3-я паре</Text>
					<Text className="miniCapsule" variant="body-large" dimmed={true}>11:30 — 12:50</Text>
				</Layout>

				<CardView orientation="vertical" className="cardsSchedule">
					<CardLesson
						room="1 корпус, 212 кабинет"
						type="Лекция"
						subject="Архитектура баз данных"
					/>
				</CardView>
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