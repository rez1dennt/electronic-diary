
import {ModalLogin} from "../../ui/ModalLogin/ModalLogin.jsx";

export const FileNameModal = ({
	                              open = false,
	                              onClose,
                              }) => {
	
	
	return (
		<ModalLogin
			open={open}
			onClose={onClose}
			title="Файл имен"
			description="Все фамилии храняться <br/>  у вас на устройстве"
			buttonText="Сделать копию"
			type="success"
		/>
	)
}