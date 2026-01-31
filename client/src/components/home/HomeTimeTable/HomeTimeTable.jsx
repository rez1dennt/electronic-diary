import "./HomeTimeTable.scss"

import {CardView} from "../../ui/CardViewer/cardView.jsx"
import {Layout} from "../../ui/layout/layout.jsx";
import { SectionCountPrefab } from "../../ui/Prefabs/prefab.section.jsx";
import { CardTallPrefab } from "../../ui/Prefabs/prefab.cards.jsx";

export const HomeTimeTable = ({className}) => {
	
	return (
		<Layout as="section" orientation="vertical" className={`section__default no-content-view ${className}`}>
			<SectionCountPrefab header="Пары" count="2"></SectionCountPrefab>
			
			<CardView scroll={true} orientation="horizontal">
				<CardTallPrefab title="Математика" state="10:00 — 11:20" tip="1 корпус, 301"></CardTallPrefab>
				<CardTallPrefab title="История" state="11:30 — 12:50" tip="1 корпус, 301"></CardTallPrefab>
			</CardView>
		</Layout>
	)
}
