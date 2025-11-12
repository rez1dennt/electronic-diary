import "./TelegramModal.scss"
import { Modal } from "../ui/ModalView/ModalView.jsx";
import { Layout } from "../ui/layout/layout.jsx";
import { Button } from "../ui/button/button.jsx";
import { CardStandart } from "../ui/card/card.jsx";
import { CardView } from "../ui/cardView/cardView.jsx";
import {PanelView} from "../ui/PanelView/PanelView.jsx";
import { Text } from "../ui/text/text.jsx";
import {CheckIcon, ArrowLeftIcon} from "../ui/icons/icons.jsx";


export const TelegramModal = ({
	                              open = false,
	                              className = "",
	                              onClose,
	                              onBack, // Добавляем проп onBack
	                              ...props
                              }) => {
	
	const handleCancel = () => {
		onClose?.();
	};
	
	const handleSave = () => {
		onClose?.();
	};
	
	const handleBack = () => {
		onBack?.(); // Используем onBack для кнопки "Назад"
	};
	
	return (
		<Modal
			open={open}
			className={`modalTelegram ${className}`}
			// УБИРАЕМ onClose чтобы нельзя было закрыть кликом на оверлей
			space_between={true}
			{...props}
		>
			<Layout orientation="vertical" marginBottom="30px" className="modalIntegration__header">
				<Layout space_between={true}>
					<Button
						onClick={handleBack} // Используем handleBack вместо handleCancel
						borderRadiusVariant="capsule"
						variant="border"
						icon={<ArrowLeftIcon />}
					>
						Назад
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
			
			<CardView orientation="vertical" gap="30px">
				<CardStandart title="неумные" additionalText="Удалить" />
				<CardStandart title="Telegram" additionalText="@neunmie" />
				<CardStandart title="Получать сообщения"/>
				<CardStandart title="Опросы из этого чата"/>
			</CardView>
		</Modal>
	)
}