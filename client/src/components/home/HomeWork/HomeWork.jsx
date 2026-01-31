import "./HomeWork.scss"

import {CardView} from "../../ui/CardViewer/cardView.jsx"
import {Layout} from "../../ui/layout/layout.jsx";
import { SectionCountPrefab } from "../../ui/Prefabs/prefab.section.jsx";
import { CardTallPrefab } from "../../ui/Prefabs/prefab.cards.jsx";

const HomeWork = ({className}) => {
	return (
		<Layout as="section" orientation="vertical" className={`section__default no-content-view ${className}`}>
			<SectionCountPrefab header="Задания" count="1"></SectionCountPrefab>

			<CardView scroll={true} orientation="horizontal">

				<CardTallPrefab title="Домашка" state="17 января" tip="Дискретная математика"></CardTallPrefab>
			</CardView>
		</Layout>
	)
}

export default HomeWork