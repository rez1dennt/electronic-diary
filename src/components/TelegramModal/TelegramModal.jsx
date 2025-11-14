import "./TelegramModal.scss"
import Switch from "../Switch/Switch.jsx";
import { Modal } from "../ui/ModalView/ModalView.jsx";
import { Layout } from "../ui/layout/layout.jsx";
import { Button } from "../ui/button/button.jsx";
import { CardStandart } from "../ui/card/card.jsx";
import { CardView } from "../ui/cardView/cardView.jsx";
import {PanelView} from "../ui/PanelView/PanelView.jsx";
import { Text } from "../ui/text/text.jsx";
import {CheckIcon, ArrowLeftIcon} from "../ui/icons/icons.jsx";

import {Toggle} from "../ui/Toggle/Toggle.jsx";
import {HookSwitch} from "../customHookSwitch/HookSwitch.jsx"

export const TelegramModal = ({
	                              open = false,
	                              className = "",
	                              onClose,
	                              onBack,
                              }) => {
	


	
	const changesSwitch = HookSwitch(false);

	

	
	const handleSave = () => {
		onClose?.();
	};
	
	const handleBack = () => {
		onBack?.();
	};
	
	return (
		<Modal
			open={open}
			className={`modalTelegram ${className}`}
			space_between={true}
		>
			<Layout orientation="vertical" marginBottom="30px" className="modalIntegration__header">
				<Layout space_between={true}>
					<Button
						onClick={handleBack}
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
				<PanelView className="TelegramModal__PanelView">
					<Layout className="TelegramModal__block" space_between={true}>
						<Text variant="header">Получать сообщения</Text>
						<Switch
							checked={changesSwitch.checked}
							onChange={changesSwitch.onChange}
							size="medium"
						/>
					</Layout>
					<Layout className="TelegramModal__block" space_between={true}>
						<Text variant="header">Опросы из этого чата</Text>
						<Toggle />
					</Layout>
				</PanelView>
			</CardView>
		</Modal>
	)
}