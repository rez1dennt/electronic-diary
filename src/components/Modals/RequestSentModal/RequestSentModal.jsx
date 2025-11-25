import { ModalLogin } from "../../ui/ModalLogin/ModalLogin.jsx";

export const RequestSentModal = ({ open, onClose }) => {
	return (
		<ModalLogin
			open={open}
			onClose={onClose}
			title="Заявка отправлена"
			description="Через некоторое время вам придет уведомление о результате"
			type="success"
			showButton={false}
		
		/>
	);
};