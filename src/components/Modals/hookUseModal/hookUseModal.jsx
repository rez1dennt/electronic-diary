
import { useState, useCallback } from 'react';

export const useModal = () => {   // ← маленькая буква "u"
	const [activeModal, setActiveModal] = useState(null);
	const [modalProps, setModalProps] = useState({});
	
	const openModal = useCallback((modalName, customProps = {}) => {
		setActiveModal(modalName);
		setModalProps(customProps);
	}, []);
	
	const closeModal = useCallback(() => {
		setActiveModal(null);
		setModalProps({});
	}, []);
	
	return {
		activeModal,
		modalProps,
		openModal,
		closeModal
	};
};
