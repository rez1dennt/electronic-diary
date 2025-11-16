import "./notifications.scss"
import { CardView } from "../../ui/cardView/cardView";
import { ContentView } from "../../ui/ContentView/ContentView";
import { Layout } from "../../ui/layout/layout";
import { Text } from "../../ui/text/text";
import { Input } from "../../ui/Input/Input";
import { CardStandart } from "../../ui/card/card";

const notifications = () => {
	return (
		<ContentView orientation="vertical" gap="20px">
			<Layout gap="10px">
				<Text variant="display" noContentView="true" dimmed={true}>Уведомления</Text>
			</Layout>

			<CardView scroll={true} orientation="horizontal">
				<CardStandart title="hello" size="miniwide"></CardStandart>
			</CardView>
		</ContentView>
	)
}

export default notifications