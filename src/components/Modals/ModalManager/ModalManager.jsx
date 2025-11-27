import {ModalLogin} from "../../ui/ModalLogin/ModalLogin.jsx";
import ModalAbsence from '../ModalAbsence/ModalAbsence';
import {ModalsConfig} from "../ModalsConfig/ModalsConfig.jsx";

export const ModalManager = ({ activeModal, modalProps, onClose }) => {
	if (!activeModal) {
		return null;
	}
	
	// Если модалка из конфига (простые)
	if (ModalsConfig[activeModal]) {
		const config = ModalsConfig[activeModal];
		return (
			<ModalLogin
				open={true}
				onClose={onClose}
				{...config}
				{...modalProps}
			/>
		);
	}
	

	switch (activeModal) {
		case 'absence':
			return (
				<ModalAbsence
					open={true}
					onClose={onClose}
					{...modalProps}
				/>
			);
		
		
		
		default:
			console.warn(`Модальное окно "${activeModal}" не найдено`);
			return null;
	}
};