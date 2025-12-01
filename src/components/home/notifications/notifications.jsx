import "./notifications.scss"

import { CardStandart } from "../../ui/card/card";
import { CardView } from "../../ui/cardView/cardView";
import { Layout } from "../../ui/layout/layout";
import { Text } from "../../ui/text/text";
import { Input } from "../../ui/Input/Input";

const notifications = () => {
	return (
		<Layout orientation="vertical" gap="var(--gap-header-and-content)" className="no-content-view">
			<Layout>
				<Text variant="display" dimmed="true">Уведомления</Text>
			</Layout>

			<CardView scroll={true} orientation="horizontal">

				<CardStandart title="Сдать!!" size="double" additionalText="3 дня назад"></CardStandart>
			</CardView>
		</Layout>
	)
}

export default notifications