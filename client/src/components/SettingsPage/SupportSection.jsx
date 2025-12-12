import { Layout } from '../ui/layout/layout.jsx';
import { Text } from '../ui/text/text.jsx';
import { CardView } from '../ui/cardView/cardView.jsx';
import { CardStandart } from '../ui/card/card.jsx';

const SupportSection = () => {
	return (
		<Layout orientation="vertical" className="page__gap_standart">
			<Layout orientation="vertical">
				<Text variant="display">Поддержка</Text>
				<Text variant="subtitle" dimmed={true}>Мы готовы вам помочь в любое время</Text>
			</Layout>
			
			<CardView orientation="vertical">
				<CardStandart title="Обучение" toggle={true} text></CardStandart>
				<CardStandart title="Нам на кофе" toggle={true}></CardStandart>
			</CardView>
		</Layout>
	);
};

export default SupportSection;
