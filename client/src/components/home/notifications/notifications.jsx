import "./notifications.scss"

import { CardStandart } from "../../ui/card/card";
import { CardView } from "../../ui/cardView/cardView";
import { Layout } from "../../ui/layout/layout";
import { SectionCountPrefab } from "../../ui/Prefabs/prefab.section.jsx";

const notifications = () => {
	return (
		<Layout as="section" orientation="vertical" className="section__default no-content-view">
			<SectionCountPrefab header="Уведомления" count="1"></SectionCountPrefab>

			<CardView scroll={true} orientation="horizontal">

				<CardStandart title="Сдать!!" size="double" additionalText="3 дня назад"></CardStandart>
			</CardView>
		</Layout>
	)
}

export default notifications