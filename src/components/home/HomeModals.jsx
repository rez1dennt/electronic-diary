import { ModalManager } from '../Modals/ModalManager/ModalManager.jsx';
import ModalAutorizationIntoApp from '../Modals/ModalAutorization/ModalAutorizationIntoApp.jsx';

export const HomeModals = ({ activeModal, modalProps, onClose }) => {
	return (
		<>
			<ModalManager
				activeModal={activeModal}
				modalProps={modalProps}
				onClose={onClose}
			/>

			<ModalAutorizationIntoApp 
				open={false}
				onClose={() => {}}
			/>
		</>
	);
};

export default HomeModals;
