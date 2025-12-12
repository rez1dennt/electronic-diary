import "./HomeWork.scss"

import { CardStandart } from "../../ui/card/card";
import { CardView } from "../../ui/cardView/cardView";
import { Layout } from "../../ui/layout/layout";
import { Text } from "../../ui/text/text";
import { Input } from "../../ui/Input/Input";

const HomeWork = () => {
	return (
		<Layout orientation="vertical" gap="var(--gap-header-and-content)" className="no-content-view">
			<Layout>
				<Text variant="display" dimmed="true">Задания</Text>
			</Layout>

			<CardView scroll={true} orientation="horizontal">

				<CardStandart title="Номера 343, 344ddddsds" size="double" additionalText="Математика"></CardStandart>
			</CardView>
		</Layout>
	)
}

export default HomeWork