import "./SettingsList.scss";
import {CardStandart} from "../../ui/card/card.jsx";
import {CardView} from "../../ui/cardView/cardView.jsx";
import {ContentView} from "../../ui/ContentView/ContentView.jsx";
import {Layout} from "../../ui/layout/layout.jsx";
import {Text} from "../../ui/text/text.jsx";

const SettingsList = () => {
	
	
	return (
		<ContentView>
			<Layout  orientation="vertical" gap = "30px">
				<Text variant="display" color = "gray">Настройка</Text>
				<CardView>
					<CardStandart title="Дисциплин" additionalText= "35 дисциплин"/>
					<CardStandart title="Интеграций"/>
					<CardStandart title="Расписания"/>
				</CardView>
			</Layout>
			
		</ContentView>
	);
}

export default SettingsList;