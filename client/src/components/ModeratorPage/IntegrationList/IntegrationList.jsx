import "./IntegrationList.scss"
import {CardStandart} from "../../ui/card/card.jsx";
import {CardView} from "../../ui/cardView/cardView.jsx";
import {Layout} from "../../ui/layout/layout.jsx";
import {Text} from "../../ui/text/text.jsx";
import { useNavigate } from "react-router-dom";

const IntegrationsList = () => {
	

	
	/*const handleTimetableClick = () => {
		navigate('/group/:groupId/timetable');
	}
	onClick={handleTimetableClick}
	*/
	return (
		
		<Layout orientation="vertical">
				<Layout gap="var(--gap-header-and-content)" orientation="vertical">
					<Text variant="display" color="gray">Интеграции</Text>
					<Layout orientation="vertical" gap="var(--gap-header-and-content2)">
						<Text variant="body" color="gray">Сообщения</Text>
						<CardView orientation="vertical" gap="var(--gap-header-and-content3)">
							<CardStandart className="IntegrationsList__card" title="неумные" additionalText="Вконтакте"/>
						
						</CardView>
					</Layout>
					<Layout orientation="vertical" gap="var(--gap-header-and-content2)">
						<Text variant="header" color="gray">Задания</Text>
						<CardView orientation="vertical" gap="var(--gap-header-and-content3)">
							<CardStandart className="IntegrationsList__card" title="ДЗ ВДО-21" additionalText="Вконтакте"/>
						
						</CardView>
					</Layout>
					<Layout orientation="vertical" gap="var(--gap-header-and-content2)">
						<Text  variant="header" color="gray" >Прочее</Text>
						<CardView orientation="vertical" gap="var(--gap-header-and-content3)">
							<CardStandart className="IntegrationsList__card" title="Расписание" additionalText="Ручное"/>
						</CardView>
					</Layout>
				</Layout>
		
		
		</Layout>
	
	);
}

export default IntegrationsList;