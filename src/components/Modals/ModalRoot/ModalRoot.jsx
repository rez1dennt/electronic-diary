import {createPortal} from "react-dom";
import {ModalManager} from "../ModalManager/ModalManager.jsx";
import StudentSettingsModal from "../StudentSettingsModal/StudentSettingsModal.jsx";

export const ModalRoot = ({ activeModal, modalProps = {}, closeModal }) => {
	if (!activeModal) return null;
	
	const position = modalProps.position || {};
	const viewportW = window.innerWidth;
	const viewportH = window.innerHeight;
	const modalWidth = modalProps.width || 360;
	
	let left = typeof position.x === "number" ? position.x : viewportW / 2;
	let top = typeof position.y === "number" ? position.y : viewportH / 2;
	
	left = Math.max(8, Math.min(left, viewportW - modalWidth - 8));
	top = Math.max(8, Math.min(top, viewportH - 8));
	
	const content = (() => {
		switch (activeModal) {
			case "studentSettings": {
				const { student, ...rest } = modalProps;
				if (!student) return null;
				
				return (
					<>
						<div onClick={closeModal} />
						<div onClick={(e) => e.stopPropagation()}>
							<StudentSettingsModal
								open={true}
								onClose={closeModal}
								student={student}
								{...rest}
							/>
						</div>
					</>
				);
			}
			
			default:
				// ✅ ВСЕ ОСТАЛЬНЫЕ МОДАЛКИ ИЗ ModalsConfig
				return (
					<ModalManager
						activeModal={activeModal}
						modalProps={modalProps}
						onClose={closeModal}
					/>
				);
		}
	})();
	
	return createPortal(content, document.body);
};

export default ModalRoot;

