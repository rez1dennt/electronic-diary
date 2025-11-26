import { ModalLogin } from "../../ui/ModalLogin/ModalLogin.jsx";

export const AccountErrorModal = ({ open, onClose,  }) => {
	return (
		<ModalLogin
			open={open}
			onClose={onClose}
			title="Вы ошиблись?"
			description="Данный аккаунт уже занят кем-то"
			buttonText="Сообщить об ошибке"
			type="error"
		
		/>
	);
};