import "./ModalAbsence.scss";
import { Modal } from "../../ui/ModalView/ModalView.jsx";
import { Layout } from "../../ui/layout/layout.jsx";
import { Button } from "../../ui/button/button.jsx";
import { CardStandart } from "../../ui/card/card.jsx";
import { CardView } from "../../ui/cardView/cardView.jsx";
import { Text } from "../../ui/text/text.jsx";
import { CrossIcon, CheckIcon, InfoCircleIcon } from "../../ui/icons/icons.jsx";
import { ContentView } from "../../ui/ContentView/ContentView.jsx"
import { InputSuggestionsProvider } from "../../ui/InputConnected/InputConnectedContext.jsx";
import { ConnectableInput } from "../../ui/InputConnected/InputConnected.jsx";
import { SuggestionsContainer } from "../../ui/InputConnected/SuggestionsContainer.jsx";
import { useState, useCallback, useMemo, useEffect } from "react";

import TipView from "../../ui/TipView/TipView.jsx"

const ModalAbsence = ({
	                      open = false,
	                      onClose,
	                      type = 'sick',
	                      className = "",
	                      ...props
                      }) => {
	
	const handleCancel = () => {
		onClose?.();
	};
	
	// Инициализируем с выбранной первой карточкой
	const [selectedCards, setSelectedCards] = useState(["card-sick"]);
	
	// Если нужно сбрасывать выбор при открытии/закрытии
	useEffect(() => {
		if (open) {
			// При открытии модалки выбираем первую карточку
			setSelectedCards(["card-sick"]);
		}
	}, [open]);
	
	const handleSelectChange = useCallback((selected) => {
		console.log('Selected cards:', selected);
		setSelectedCards(selected);
	}, []);

	// Проверяем, выбрана ли вторая карточка
	const isSecondCardSelected = useMemo(() => {
		return selectedCards.includes("card-document");
	}, [selectedCards]);

	const infoMenuItems = [
    {
		label: "Официальный документ,\nподписанный вашими\n родителями или колледжем"
		},
	];
	
	console.log('Current selection:', selectedCards, 'isSecondCardSelected:', isSecondCardSelected);

	return (
		<Modal
			className={`modalAbsence ${className}`}
			space_between={true}
			open={open}
			onClose={onClose}
			{...props}
		>
			<ContentView orientation="vertical" space_between={true}>
				<Layout orientation="vertical" gap="40px" className="no-content-view">
					<Layout space_between={true}>
						<Button
							onClick={handleCancel}
							borderRadiusVariant="capsule"
							variant="border"
							isFloating={true}
							isNavigation={true}
							icon={<CrossIcon />}
						>
							Отмена
						</Button>
						
						<Button
							borderRadiusVariant="capsule"
							variant="border"
							isFloating={true}
							disabled={true}
							icon={<CheckIcon />}
						>
							Сохранить
						</Button>
					</Layout>
					
					<CardView
						className="modalAbsence__pageCards"
						select="single"
						onSelectChange={handleSelectChange}
						selected={selectedCards} // Передаем выбранные карточки
						toggle={true}
					>
						<CardStandart
							id="card-sick"
							title="Болеет"
							additionalText="По справке"
							size="double"
							dimmedAdditionalText={true}
							// Убираем active={true} - это теперь управляется через CardView
						/>

						
						<CardStandart
							id="card-document"
							title="По документу"
							size="double"
							element={
							<TipView
								menuItems={infoMenuItems}
								menuOptions={{ textOnly: true }}
								trigger="hover">
								<InfoCircleIcon />
							</TipView>}
						/>
					</CardView>
				</Layout>
				
				<Layout orientation="vertical" gap="10px">
					<InputSuggestionsProvider>
						<Layout orientation="vertical" gap="10px">
							<Layout gap="10px">
								<Text variant="display" dimmed={true}>с</Text>
								<ConnectableInput
									variant="display"
									placeholder="Сегодня"
									id="date1"
									suggestions={[]}
								/>
							</Layout>
							
							<SuggestionsContainer activeId="date1" />
						</Layout>
						
						{isSecondCardSelected && (
							<Layout orientation="vertical" gap="10px">
								<Layout gap="10px">
									<Text variant="display" dimmed={true}>до</Text>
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