import {Button} from "../../ui/button/button.jsx";
import {CardBase} from "../../ui/card/card.jsx";
import {CardView} from "../../ui/cardView/cardView.jsx";
import {PlusIcon} from "../../ui/icons/icons.jsx";
import {Layout} from "../../ui/layout/layout.jsx";
import {Text} from "../../ui/text/text.jsx";
import "./TimeTableBlock.scss"

export const TimeTableBlock = () => {
	return (
		<Layout className="TimeTableBlock">
			<CardView  className="TimeTable__stretch"  orientation="vertical" gap="30px">
				<CardBase   title="Каждая неделя" orientation="vertical">
					<Layout>
						<Text variant="title">14 пар</Text>
					</Layout>
				</CardBase>
				
				<CardBase title="Понедельник" orientation="vertical">
					<Layout orientation="vertical">
						<Text variant="title">3 пары</Text>
						<Text variant="title" color="gray">ко 2-ой</Text>
					</Layout>
				</CardBase>
				
				<CardBase title="Занятие" orientation="vertical">
					<Layout orientation="vertical">
						<Text >1 корпус, 003 кабинет</Text>
						<Text>10:00 — 11:20</Text>
						<Text variant="title">История</Text>
						<Text>Вся группа</Text>
					</Layout>
				</CardBase>
				
				
				<CardBase
					title="1 корпус, 301 кабинет"
					orientation="vertical"
					as="div"
				>
					<Text marginBottom="15px" variant="header">11:30 — 12:50</Text>
					<Layout gap="5px">
						<Button variant="border">8:30 — 9:50</Button>
						<Button  variant="border">10:00 — 11:20</Button>
						<Button variant="border">11:30 — 12:50</Button>
						<Button variant="border">13:30 — 14:50</Button>
						<Button variant="border">15:00 — 16:20</Button>
					</Layout>
					<Layout marginTop="35px" orientation="vertical" gap="5px">
						<Text variant="header">История</Text>
						<Text variant="title">Вся группа</Text>
					</Layout>
				</CardBase>
				
				
				<CardBase
					title="1 корпус, 301 кабинет"
					orientation="vertical"
					as="div"
				>
					<Text marginBottom="15px" variant="header">11:30 — 12:50</Text>
					<Layout marginTop="35px" orientation="vertical" gap="5px">
						<Text variant="header">История</Text>
						<Text variant="title">Вся группа</Text>
					</Layout>
				</CardBase>
				
				
				<Button select = "single" marginBottom="35px" variant="transparent" icon={<PlusIcon/>}>
					Добавить пару
				</Button>
			</CardView>
		</Layout>
	
	)
}