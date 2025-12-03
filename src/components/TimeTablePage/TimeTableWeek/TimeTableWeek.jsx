import {Button} from "../../ui/button/button.jsx";
import {CardBase} from "../../ui/card/card.jsx";
import {CardView} from "../../ui/cardView/cardView.jsx";
import {PlusIcon} from "../../ui/icons/icons.jsx";
import {Layout} from "../../ui/layout/layout.jsx";
import {Text} from "../../ui/text/text.jsx";
import "../TimeTableBlock/TimeTableBlock.scss"

export const TimeTableWeek = () => {
	return (
		<Layout className="TimeTableWeek">
			<CardView className="TimeTable__stretch" orientation="vertical" gap = "30px">
				<CardBase orientation="vertical" title="Вторник">
					<Layout orientation= "vertical">
						<Text variant= "title">3 пары</Text>
						<Text variant= "title" color="gray">ко 2-ой</Text>
					</Layout>
				
				</CardBase>
				<CardBase orientation="vertical" title="Среда">
					<Layout orientation= "vertical">
						<Text  color="gray" variant= "title">Нет пар</Text>
					
					</Layout>
				
				</CardBase>
				<CardBase orientation="vertical" title="Четверг">
					<Layout orientation= "vertical">
						<Text variant= "title">3 пары</Text>
						<Text variant= "title"  color="gray">ко 3-ей</Text>
					</Layout>
				
				</CardBase>
				<CardBase orientation="vertical" title="Пятница">
					<Layout orientation= "vertical">
						<Text variant= "title">5 пар</Text>
						<Text variant= "title"  color="gray">к 1-ой</Text>
					</Layout>
				
				</CardBase>
				<CardBase orientation="vertical" title="Суббота">
					<Layout orientation= "vertical">
						<Text variant= "title"  color="gray">Нет пар</Text>
					
					</Layout>
				
				</CardBase>
				<CardBase orientation="vertical" title="Воскресенье">
					<Layout orientation= "vertical">
						<Text variant= "title"  color="gray">Нет пар</Text>
					
					</Layout>
				
				</CardBase>
				<Button variant= "transparent" icon={<PlusIcon/>}>Добавить неделю</Button>
			</CardView>
		</Layout>
	
	
	
	)
}

