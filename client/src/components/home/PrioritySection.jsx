import { Layout } from '../ui/layout/layout.jsx';
import { Text } from '../ui/text/text.jsx';
import {PriorityView} from '../ui/PriorityView/PriorityView.jsx';
import { Button } from '../ui/button/button.jsx';

const PrioritySection = ({ onOpenAbsence }) => {
	const priorityData = [
		{
			title: "Нам кажется, \nВы приболели?",
			tip: "Забота о вас",
			content: <Layout orientation="vertical" gap="10px">
				<Button
					variant="glass"
					borderRadiusVariant="capsule"
					onClick={onOpenAbsence}
				>
					Открыть больничный
				</Button>
			</Layout>,
			color: "blue"
		},
		{
			title: "Приоритет 2",
			tip: "Совет 2",
			content: <div>Контент для второго приоритета</div>,
			color: "red"
		}
	];

	return (
		<Layout orientation="vertical" gap="var(--gap-header-and-content)">
			<Text variant="display" noContentView="true" dimmed="true">Важное</Text>
			<PriorityView priorityItems={priorityData} />
		</Layout>
	);
};

export default PrioritySection;
