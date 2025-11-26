import { ModalLogin } from "../../ui/ModalLogin/ModalLogin.jsx";

export const LoadingModal = ({ open, onClose }) => {
	return (
		<ModalLogin
			open={open}
			onClose={onClose}
			title="Океемся"
			description="Может занять немного времени"
			type="info"
			showButton={false}
			showCloseIcon={false}
		/>
	);
};