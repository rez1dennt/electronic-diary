import "./HomeWork.scss"

import { CardStandart } from "../../ui/card/card";
import { CardView } from "../../ui/cardView/cardView";
import { Layout } from "../../ui/layout/layout";
import { SectionCountPrefab } from "../../ui/Prefabs/prefab.section.jsx";

const HomeWork = () => {
	return (
		<Layout as="section" orientation="vertical" className="section__default no-content-view">
			<SectionCountPrefab header="Задания" count="1"></SectionCountPrefab>

			<CardView scroll={true} orientation="horizontal">

				<CardStandart title="Номера 343, 344ddddsds" size="double" additionalText="Математика"></CardStandart>
			</CardView>
		</Layout>
	)
}

export default HomeWork