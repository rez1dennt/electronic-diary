import "./HomeTimeTable.scss"
import {CardStandart} from "../../ui/card/card.jsx";
import {CardView} from "../../ui/cardView/cardView.jsx";
import {Input} from "../../ui/Input/Input.jsx";
import {Layout} from "../../ui/layout/layout.jsx";
import {Text} from "../../ui/text/text.jsx";

export const HomeTimeTable = () => {
	
	return (
		<Layout orientation="vertical" gap="var(--gap-header-and-content)" className="no-content-view">
			<Layout>
				<Text variant="display" noContentView="true" dimmed="true">Расписание</Text>
			</Layout>
			
			<CardView scroll={true} orientation="horizontal">
				<CardStandart title="Математика" size="double" additionalText="10:00 — 11:20" tip="1 корпус, 301"></CardStandart>
				<CardStandart title="История" size="double" additionalText="11:30 — 12:50" tip="1 корпус, 301"></CardStandart>
			</CardView>
		</Layout>
	)
}
