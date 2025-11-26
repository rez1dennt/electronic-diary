import "./SettingsList.scss";
import { CardStandart } from "../../ui/card/card.jsx";
import { CardView } from "../../ui/cardView/cardView.jsx";
import { ContentView } from "../../ui/ContentView/ContentView.jsx";
import { Layout } from "../../ui/layout/layout.jsx";
import { Text } from "../../ui/text/text.jsx";
import { useState } from "react";
import ModalIntegration from "../../Modals/ModalIntegration/ModalIntegration.jsx";

const SettingsList = () => {
	const [isModalOpen, setIsModalOpen] = useState(false);
	
	const handleIntegrationsClick = () => {
		setIsModalOpen(true);
	};
	
	const handleCloseModal = () => {

		setIsModalOpen(false);
	};
	

	
	return (
		<ContentView>
			<Layout orientation="vertical" gap="30px">
				<Text variant="display" color="gray">Настройка</Text>
				<CardView className="SettingsList__nav">
					<CardStandart title="Дисциплин" additionalText="35 дисциплин"/>
						<CardStandart style={{ cursor: 'pointer' }} title="Интеграций" onClick={handleIntegrationsClick}/>
					<CardStandart title="Расписания"/>
				</CardView>
			</Layout>
			
			{/* Передаем open и onClose */}
			<ModalIntegration
				open={isModalOpen}
				onClose={handleCloseModal}
			/>
		</ContentView>
	);
};

export default SettingsList;