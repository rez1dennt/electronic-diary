import { Layout } from '../ui/layout/layout.jsx';
import { Text } from '../ui/text/text.jsx';
import { PanelView } from '../ui/PanelView/PanelView.jsx';
import { Toggle } from '../ui/Toggle/Toggle.jsx';

const NotificationsSection = () => {
	return (
		<Layout orientation="vertical" className="page__gap_standart">
			<Layout orientation="vertical">
				<Text variant="display" dimmed={true}>Уведомления</Text>
				<Text variant="title" dimmed={true}>Выберите какие уведомления вам стоит присылать в ботах</Text>
			</Layout>
			
			<PanelView>
				<Layout space_between={true}>
					<Text variant="title">Изменения</Text>
					<Toggle></Toggle>
				</Layout>

				<Layout space_between={true}>
					<Text variant="title">Новая оценка</Text>
					<Toggle></Toggle>
				</Layout>

				<Layout space_between={true}>
					<Text variant="title">Советы</Text>
					<Toggle></Toggle>
				</Layout>

				<Layout space_between={true}>
					<Text variant="title">Дедлайны</Text>
					<Toggle></Toggle>
				</Layout>
			</PanelView>
		</Layout>
	);
};

export default NotificationsSection;
