import { Layout } from '../ui/layout/layout.jsx';
import { Text } from '../ui/text/text.jsx';
import { PanelView } from '../ui/PanelView/PanelView.jsx';
import { Toggle } from '../ui/Toggle/Toggle.jsx';

const ExperimentalSection = () => {
	return (
		<Layout orientation="vertical" className="page__gap_standart">
			<Layout orientation="vertical">
				<Text variant="display">Экспериментальное</Text>
				<Text variant="subtitle" dimmed={true}>Нам важно тестировать новые функции</Text>
			</Layout>
			
			<PanelView>
				<Layout space_between={true}>
					<Text variant="subtitle2">ИИ-помощник</Text>
					<Toggle></Toggle>
				</Layout>
			</PanelView>
		</Layout>
	);
};

export default ExperimentalSection;
