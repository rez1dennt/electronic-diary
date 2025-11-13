import "./ModalIntegration.scss";
import { Modal } from "../ui/ModalView/ModalView.jsx";
import { Layout } from "../ui/layout/layout.jsx";
import { Button } from "../ui/button/button.jsx";
import { CardStandart } from "../ui/card/card.jsx";
import { CardView } from "../ui/cardView/cardView.jsx";
import { Text } from "../ui/text/text.jsx";
import { CrossIcon, CheckIcon, ArrowLeftIcon } from "../ui/icons/icons.jsx";
import { useState } from "react";
import { TelegramModal } from "../TelegramModal/TelegramModal.jsx";

const ModalIntegration = ({
	                          open = false,
	                          className = "",
	                          onClose,
	                          ...props
                          }) => {
	
	const [isTelegramModalOpen, setIsTelegramModalOpen] = useState(false);
	
	const handleCancel = () => {
		onClose?.();
	};
	
	const handleSave = () => {
		onClose?.();
	};
	
	// Функция только для первой карточки "неумные"
	const handleFirstTelegramClick = () => {
		setIsTelegramModalOpen(true);
	};
	
	const handleCloseTelegramModal = () => {
		setIsTelegramModalOpen(false);
	};
	
	const handleBackToIntegration = () => {
		setIsTelegramModalOpen(false);
	};
	
	return (
		<>
			{/* Главное модальное окно интеграций */}
			<Modal
				open={open && !isTelegramModalOpen}
				className={`modalIntegration ${className}`}
				// УБИРАЕМ onClose чтобы нельзя было закрыть кликом на оверлей
				space_between={true}
				{...props}
			>
				{/* Фиксированный верхний блок с кнопками */}
				<Layout orientation="vertical" marginBottom="30px" className="modalIntegration__header">
					<Layout space_between={true}>
						<Button
							onClick={handleCancel}
							borderRadiusVariant="capsule"
							variant="border"
							icon={<CrossIcon />}
						>
							Отмена
						</Button>
						
						<Button
							onClick={handleSave}
							borderRadiusVariant="capsule"
							variant="border"
							icon={<CheckIcon />}
						>
							Сохранить
						</Button>
					</Layout>
				</Layout>
				
				{/* Прокручиваемый контент */}
				<div className="modal-integration__content">
					<Layout orientation="vertical" gap="30px">
						<Layout orientation="vertical" gap="10px">
							<Layout orientation="vertical" gap="20px">
								<Text variant="header" color="gray">Сообщения</Text>
								<CardView orientation="vertical" gap="15px">
									{/* ТОЛЬКО эта карточка открывает модальное окно */}
									<div onClick={handleFirstTelegramClick} style={{ cursor: 'pointer' }}>
										<CardStandart
											title="неумные"
											additionalText="Telegram"
										/>
									</div>
									{/* Остальные карточки без клика */}
									<CardStandart
										title="ВДО-21"
										additionalText="Telegram"
									/>
									<CardStandart
										title="ВДО-21"
										additionalText="Max"
									/>
								</CardView>
							</Layout>
							
							{/* Домашние задания */}
							<Layout orientation="vertical" gap="15px">
								<Text variant="header" color="gray">Домашние задания</Text>
								<CardView orientation="vertical">
									{/* Эта карточка тоже без клика */}
									<CardStandart
										title="ВДО-21"
										additionalText="Telegram"
									/>
								</CardView>
							</Layout>
							
							{/* Расписание */}
							<Layout orientation="vertical">
								<Text variant="header" color="gray">Расписание</Text>
							</Layout>
						</Layout>
					</Layout>
				</div>
				
				{/* Фиксированный нижний блок с кнопкой */}
				<Layout marginTop="12px" orientation="vertical" className="modalIntegration__footer">
					<Button variant="primary">Добавить интеграцию</Button>
				</Layout>
			</Modal>
			
			{/* Модальное окно Telegram */}
			<TelegramModal
				open={isTelegramModalOpen}
				onClose={handleCloseTelegramModal}
				onBack={handleBackToIntegration}
			/>
		</>
	);
};

export default ModalIntegration;