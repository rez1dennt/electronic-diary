import {ModalLogin} from "../../ui/ModalLogin/ModalLogin.jsx";


export const FileNotFoundModal = ({ open, onClose }) => {
	return (
		<ModalLogin
			open={open}
			onClose={onClose}
			title="Файл не найден"
			description="Фамилии стали неизвестны, <br/> видимо вы очистили кэш"
			buttonText="Загрузить"
			type="error"
		/>
	);
};