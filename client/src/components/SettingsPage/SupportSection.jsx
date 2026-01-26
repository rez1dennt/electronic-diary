import { Layout } from '../ui/layout/layout.jsx';
import { Text } from '../ui/text/text.jsx';
import { CardView } from '../ui/cardView/cardView.jsx';
import { CardStandart } from '../ui/card/card.jsx';
import { SectionDefaultPrefab } from '../ui/Prefabs/prefab.section.jsx';

const SupportSection = () => {
	return (
		<Layout orientation="vertical" className="page__gap_standart">
			<SectionDefaultPrefab header="Поддержка" description="Мы готовы вам помочь в любое время"></SectionDefaultPrefab>
			
			<CardView orientation="vertical">
				<CardStandart title="Обучение" toggle={true} text></CardStandart>
				<CardStandart title="Нам на кофе" toggle={true}></CardStandart>
			</CardView>
		</Layout>
	);
};

export default SupportSection;
