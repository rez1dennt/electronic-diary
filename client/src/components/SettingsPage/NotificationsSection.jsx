import { Layout } from '../ui/layout/layout.jsx';
import { Text } from '../ui/text/text.jsx';
import { PanelView } from '../ui/PanelView/PanelView.jsx';
import { Toggle } from '../ui/Toggle/Toggle.jsx';
import { SectionDefaultPrefab } from '../ui/Prefabs/prefab.section.jsx';

const NotificationsSection = () => {
	return (
		<Layout as="section" orientation="vertical" className="section__default">
			<SectionDefaultPrefab header="Уведомления" description="Выберите какие уведомления вам стоит присылать в ботах"></SectionDefaultPrefab>
			
			<PanelView>
				<Layout space_between={true}>
					<Text variant="subtitle2">Изменения</Text>
					<Toggle></Toggle>
				</Layout>

				<Layout space_between={true}>
					<Text variant="subtitle2">Новая оценка</Text>
					<Toggle></Toggle>
				</Layout>

				<Layout space_between={true}>
					<Text variant="subtitle2">Советы</Text>
					<Toggle></Toggle>
				</Layout>

				<Layout space_between={true}>
					<Text variant="subtitle2">Дедлайны</Text>
					<Toggle></Toggle>
				</Layout>
			</PanelView>
		</Layout>
	);
};

export default NotificationsSection;
