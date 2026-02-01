import "./notifications.scss"

import {CardView} from "../../ui/CardViewer/cardView.jsx"
import {Layout} from "../../ui/layout/layout.jsx";
import { SectionCountPrefab } from "../../ui/Prefabs/prefab.section.jsx";
import { CardTallPrefab } from "../../ui/Prefabs/prefab.cards.jsx";

const notifications = ({className}) => {
	return (
		<Layout as="section" orientation="vertical" className={`section__default no-content-view ${className}`}>
			<SectionCountPrefab header="Уведомления" count="1"></SectionCountPrefab>

			<CardView scroll={true} orientation="horizontal">

				<CardTallPrefab title="Скиньтесь за пиццу" state="СБОР" tip="До 12 января 78 рублей"></CardTallPrefab>
			</CardView>
		</Layout>
	)
}

export default notifications