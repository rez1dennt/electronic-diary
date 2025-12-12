import { Layout } from '../ui/layout/layout.jsx';
import { Text } from '../ui/text/text.jsx';
import { PanelView } from '../ui/PanelView/PanelView.jsx';
import { Toggle } from '../ui/Toggle/Toggle.jsx';

const NotificationsSection = () => {
	return (
		<Layout orientation="vertical" className="page__gap_standart">
			<Layout orientation="vertical">
				<Text variant="display">Уведомления</Text>
				<Text variant="subtitle" dimmed={true}>Выберите какие уведомления вам стоит присылать в ботах</Text>
			</Layout>
			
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
