import "./ModalAbsence.scss";
import { Modal } from "../ui/ModalView/ModalView";
import { Layout } from "../ui/layout/layout";
import { Button } from "../ui/button/button";
import { CardStandart } from "../ui/card/card";
import { CardView } from "../ui/cardView/cardView";
import { Text } from "../ui/text/text";
import { CrossIcon, CheckIcon, InfoCircleIcon } from "../ui/icons/icons";
import { ContentView } from "../ui/ContentView/ContentView"

import { InputSuggestionsProvider } from "../ui/InputConnected/InputConnectedContext";
import { ConnectableInput } from "../ui/InputConnected/InputConnected";
import { SuggestionsContainer } from "../ui/InputConnected/SuggestionsContainer";

import { useState, useCallback } from "react";

const ModalAbsence = ({
	                      className = "",
	                      onClose,
	                      ...props
                      }) => {
	
	const handleCancel = () => {
		onClose?.();
	};
	
	const [selectedCards, setSelectedCards] = useState([]);
	
	// Исправление 1: useCallback для предотвращения бесконечного рендера
	const handleSelectChange = useCallback((selected) => {
		setSelectedCards(selected);
	}, []);
	
	// Исправление 2: Убрали булево значение active
	return (
		<Modal className={`modalAbsence ${className}`} space_between={true} {...props}>
			<ContentView orientation="vertical" space_between={true}>
				<Layout orientation="vertical" gap="40px" className="no-content-view">
					<Layout space_between={true}>
						<Button
							onClick={handleCancel}
							borderRadiusVariant="capsule"
							variant="border"
							isFloating__modal="true"
							isNavigation__modal="true"
							icon={<CrossIcon />}
						>
							Отмена
						</Button>
						
						<Button
							borderRadiusVariant="capsule"
							variant="border"
							isFloating__modal="true"
							disabled="true"
							icon={<CheckIcon />}
						>
							Сохранить
						</Button>
					</Layout>
					

					<CardView
						className="modalAbsence__pageCards"
						select="single"
						onSelectChange={handleSelectChange}
						scroll="true"
					>
					
						<CardStandart
							title="Болеет"
							additionalText="По справке"
							size="wide"
							dimmedAdditionalText={true}
						/>
						<CardStandart
							title="По документу"
							size="wide"
							element={<InfoCircleIcon />}
						/>
					</CardView>
				</Layout>
				
				<Layout orientation="vertical" gap="10px">
					<InputSuggestionsProvider>
						<Layout orientation="vertical" gap="10px">
							<Layout gap="10px">
								<Text variant="display">с</Text>
								<ConnectableInput
									variant="display"
									placeholder="Сегодня"
									id="date1"
									suggestions={[]}
								/>
							</Layout>
							
							<SuggestionsContainer activeId="date1" />
						</Layout>
						
						{/* Исправление 5: Проверяем ID карточки правильно */}
						{selectedCards.includes("card-1") && ( // или "card-0" в зависимости от реализации CardView
							<Layout orientation="vertical" gap="10px">
								<Layout gap="10px">
									<Text variant="display">до</Text>
									<ConnectableInput
										variant="display"
										placeholder="день.месяц.год"
										id="date2"
										suggestions={['apple', 'banana']}
									/>
								</Layout>
								
								<SuggestionsContainer activeId="date2" />
							</Layout>
						)}
					</InputSuggestionsProvider>
				</Layout>
			</ContentView>
		</Modal>
	);
}

export default ModalAbsence;