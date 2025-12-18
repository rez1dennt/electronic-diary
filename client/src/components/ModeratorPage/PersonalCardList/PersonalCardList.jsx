import "./PersonalCardList.scss";


import {CardStandart} from "../../ui/card/card.jsx";
import {CardView} from "../../ui/cardView/cardView.jsx";


import { Layout } from "../../ui/layout/layout.jsx";
import {Text} from "../../ui/text/text.jsx";


const PersonalCardList = () => {
	return (
		<Layout orientation="vertical" >
		<Text marginBottom = "25px" variant="header">Журнал</Text>
			<CardView>
				<CardStandart
				title="Оценки"
				additionalText="Отчет"
				/>
				<CardStandart
					title="Посещаемость"
					additionalText="Отчет"
				/>
			</CardView>
		</Layout>

	);
}

export default PersonalCardList;