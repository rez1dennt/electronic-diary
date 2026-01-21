import { Layout } from '../ui/layout/layout.jsx';
import { Text } from '../ui/text/text.jsx';
import { PanelView } from '../ui/PanelView/PanelView.jsx';
import { Toggle } from '../ui/Toggle/Toggle.jsx';
import { SectionDefaultPrefab } from '../ui/Prefabs/prefab.section.jsx';

const ExperimentalSection = () => {
	return (
		<Layout as="section" orientation="vertical" className="section__default">
			<SectionDefaultPrefab header="Экспериментальное" description="Нам важно тестировать новые функции"></SectionDefaultPrefab>
			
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
