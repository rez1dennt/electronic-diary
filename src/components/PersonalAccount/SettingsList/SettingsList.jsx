import "./SettingsList.scss";
import {useNavigate} from "react-router-dom";
import { CardStandart } from "../../ui/card/card.jsx";
import { CardView } from "../../ui/cardView/cardView.jsx";
import { ContentView } from "../../ui/ContentView/ContentView.jsx";
import { Layout } from "../../ui/layout/layout.jsx";
import { Text } from "../../ui/text/text.jsx";
import { useState } from "react";
import ModalIntegration from "../../ModalIntegration/ModalIntegration.jsx";

const SettingsList = () => {
	const [isModalOpen, setIsModalOpen] = useState(false);
	
	const handleIntegrationsClick = () => {
		setIsModalOpen(true);
	};
	
	const handleCloseModal = () => {

		setIsModalOpen(false);
	};
	
	
	const navigate = useNavigate();
	
	const handleTimetableClick = () => {
		navigate('/timetable');
	}

	
	return (
		<ContentView>
			<Layout orientation="vertical" gap="30px">
				<Text variant="display" color="gray">Настройка</Text>
				<CardView>
					<CardStandart title="Дисциплин" additionalText="35 дисциплин"/>
					
				
					<div onClick={handleIntegrationsClick} >
						<CardStandart style={{ cursor: 'pointer' }} title="Интеграций"/>
					</div>
					
					<CardStandart  onClick={handleTimetableClick} style={{ cursor: 'pointer' }} title="Расписания"/>
				</CardView>
			</Layout>
			
	
			<ModalIntegration
				open={isModalOpen}
				onClose={handleCloseModal}
			/>
		</ContentView>
	);
};

export default SettingsList;