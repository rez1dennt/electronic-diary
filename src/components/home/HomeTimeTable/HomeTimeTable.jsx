import "./HomeTimeTable.scss"
import {CardGrade, CardStandart} from "../../ui/card/card.jsx";
import {CardView} from "../../ui/cardView/cardView.jsx";
import {ContentView} from "../../ui/ContentView/ContentView.jsx";
import {Input} from "../../ui/Input/Input.jsx";
import {Layout} from "../../ui/layout/layout.jsx";
import {Text} from "../../ui/text/text.jsx";

export const HomeTimeTable = () => {
	
	return (
		<ContentView orientation="vertical" gap="20px">
			<Layout gap="10px">
				<Text variant="display" noContentView="true" dimmed="true">Расписание</Text>
			</Layout>
			
			<CardView scroll={true} orientation="horizontal">
	
			</CardView>
		</ContentView>
	)
}
