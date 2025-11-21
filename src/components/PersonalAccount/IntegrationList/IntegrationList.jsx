import "./IntegrationList.scss"
import {CardStandart} from "../../ui/card/card.jsx";
import {CardView} from "../../ui/cardView/cardView.jsx";
import {ContentView} from "../../ui/ContentView/ContentView.jsx";
import {Layout} from "../../ui/layout/layout.jsx";
import {Text} from "../../ui/text/text.jsx";
import { useNavigate } from "react-router-dom";

const IntegrationsList = () => {
	
	const navigate = useNavigate();
	
	const handleTimetableClick = () => {
		navigate('/timetable');
	}
	
	
	return (
		
		<Layout>
			<ContentView>
				<Layout gap="var(--gap-header-and-content)" orientation="vertical">
					<Text variant="display" color="gray">Интеграции</Text>
					<Layout orientation="vertical" gap="var(--gap-header-and-content2)">
						<Text variant="header" color="gray">Сообщения</Text>
						<CardView orientation="vertical" gap="var(--gap-header-and-content3)">
							<CardStandart className="IntegrationsList__card" title="неумные" additionalText="Telegram"/>
							<CardStandart className="IntegrationsList__card" title="ВДО-21" additionalText="Telegram"/>
							<CardStandart className="IntegrationsList__card" title="ВДО-21" additionalText="Max"/>
						</CardView>
					</Layout>
					<Layout orientation="vertical" gap="var(--gap-header-and-content2)">
						<Text variant="header" color="gray">Домашнее задание</Text>
						<CardView orientation="vertical" gap="var(--gap-header-and-content3)">
							<CardStandart className="IntegrationsList__card" title="ВДО-21" additionalText="Telegram"/>
						
						</CardView>
					</Layout>
					<Layout orientation="vertical" gap="var(--gap-header-and-content2)">
						<Text className= "IntegrationsList__timetable" variant="header" color="gray"  onClick={handleTimetableClick}>Расписание</Text>
						<CardView orientation="vertical" gap="var(--gap-header-and-content3)">
							<CardStandart className="IntegrationsList__card" title="Ручное" additionalText="Без сервиса"/>
						</CardView>
					</Layout>
				</Layout>
			</ContentView>
		
		
		</Layout>
	
	);
}

export default IntegrationsList;