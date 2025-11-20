import "./HomeWork.scss"

import { CardStandart } from "../../ui/card/card";
import { CardView } from "../../ui/cardView/cardView";
import { ContentView } from "../../ui/ContentView/ContentView";
import { Layout } from "../../ui/layout/layout";
import { Text } from "../../ui/text/text";
import { Input } from "../../ui/Input/Input";

const HomeWork = () => {
	return (
		<ContentView orientation="vertical" gap="20px">
			<Layout gap="10px">
				<Text variant="display" noContentView="true" dimmed="true">Задания</Text>
			</Layout>

			<CardView scroll={true} orientation="horizontal">

				<CardStandart title="Номера 343, 344" size="double"></CardStandart>
			</CardView>
		</ContentView>
	)
}

export default HomeWork