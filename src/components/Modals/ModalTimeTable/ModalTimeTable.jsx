import {Modal} from "../../ui/ModalView/ModalView.jsx";
import {Layout} from "../../ui/layout/layout.jsx";
import {Button} from "../../ui/button/button.jsx";
import {CardLesson } from "../../ui/card/cardLesson.jsx";
import {CardView} from "../../ui/cardView/cardView.jsx";
import {Text} from "../../ui/text/text.jsx";
import {CrossIcon, ArrowRightIcon, ChevronDownIcon} from "../../ui/icons/icons.jsx";
import DropdownMenu from "../../ui/DropdownMenu/DropdownMenu.jsx";
import { PanelView } from "../../ui/PanelView/PanelView.jsx";

import "./ModalTimeTable.scss"


const ModalTimeTable = ({
	                        open = false,
	                        className = "",
	                        onClose,
	                        ...props
                        }) => {
	
	
	const handleCancel = () => {
		onClose?.();
	};

	const weeks = [
		{ label: "Текущая", value: "current", },
		{ label: "Следующая", value: "next", },
		{ label: "Предыдущая", value: "prev", }
	]

	
	
	return (
		<>
			
			<Modal
				open={open}
				className={`modalIntegration ${className}`}
				
				space_between={true}
				{...props}
			>
				
				<Layout orientation="vertical" marginBottom="30px" className="modalIntegration__header">
					<Layout space_between={true}>
						<Button
							onClick={handleCancel}
							borderRadiusVariant="capsule"
							variant="borderBlur"
							isFloating={true}
							isNavigation={true}
							icon={<CrossIcon />}
						>
							Отмена
						</Button>
					</Layout>
				</Layout>
				
				<Layout orientation="vertical" gap="15px">
					<Layout orientation="vertical">
						<Text variant="subtitle" dimmed={true}>10-я неделя</Text>
						<Layout space_between={true}>
							<DropdownMenu items={weeks} initialValue="current"/>

							<Text className="miniCapsule" variant="subtitle" dimmed={true}>14 пар</Text>
						</Layout>
					</Layout>

					<PanelView orientation="row" className="calendar">
						<Layout orientation="vertical" className="calendarButton active">
							<Text className="calendarButton__dayOfWeek" variant="body" dimmed={true}>Пн</Text>
							<Text className="calendarButton__number" variant="body-large">1</Text>
						</Layout>
						<Layout orientation="vertical" className="calendarButton">
							<Text className="calendarButton__dayOfWeek" variant="body" dimmed={true}>Вт</Text>
							<Text className="calendarButton__number" variant="body-large">2</Text>
						</Layout>

						<Layout orientation="vertical" className="calendarButton">
							<Text className="calendarButton__dayOfWeek" variant="body" dimmed={true}>Ср</Text>
							<Text className="calendarButton__number" variant="body-large">3</Text>
						</Layout>

						<Layout orientation="vertical" className="calendarButton">
							<Text className="calendarButton__dayOfWeek" variant="body" dimmed={true}>Чт</Text>
							<Text className="calendarButton__number" variant="body-large">4</Text>
						</Layout>

						<Layout orientation="vertical" className="calendarButton today">
							<Text className="calendarButton__dayOfWeek" variant="body" dimmed={true}>Пт</Text>
							<Text className="calendarButton__number" variant="body-large">5</Text>
						</Layout>

						<Layout orientation="vertical" className="calendarButton">
							<Text className="calendarButton__dayOfWeek" variant="body" dimmed={true}>Сб</Text>
							<Text className="calendarButton__number" variant="body-large">6</Text>
						</Layout>

						<Layout orientation="vertical" className="calendarButton">
							<Text className="calendarButton__dayOfWeek" variant="body" dimmed={true}>Вс</Text>
							<Text className="calendarButton__number" variant="body-large">31</Text>
						</Layout>
					</PanelView>
					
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
				</Layout>
			</Modal>
		</>
	);
};

export default ModalTimeTable;