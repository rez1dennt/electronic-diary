import "./HomeTimeTable.scss"
import {CardStandart} from "../../ui/card/card.jsx";
import {CardView} from "../../ui/cardView/cardView.jsx";
import {Layout} from "../../ui/layout/layout.jsx";
import { SectionCountPrefab } from "../../ui/Prefabs/prefab.section.jsx";

export const HomeTimeTable = () => {
	
	return (
		<Layout as="section" orientation="vertical" className="section__default no-content-view">
			<SectionCountPrefab header="Пары" count="2"></SectionCountPrefab>
			
			<CardView scroll={true} orientation="horizontal">
				<CardStandart title="Математика" size="double" additionalText="10:00 — 11:20" tip="1 корпус, 301"></CardStandart>
				<CardStandart title="История" size="double" additionalText="11:30 — 12:50" tip="1 корпус, 301"></CardStandart>
			</CardView>
		</Layout>
	)
}
