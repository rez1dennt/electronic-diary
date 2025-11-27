import { Modal } from "../ModalView/ModalView.jsx";
import { ContentView } from "../ContentView/ContentView.jsx";
import { Layout } from "../layout/layout.jsx";
import { Text } from "../text/text.jsx";
import { Button } from "../button/button.jsx";
import { CrossIcon } from "../icons/icons.jsx";
import './ModalLogin.scss';

export const ModalLogin = ({
	                           open,
	                           onClose,
	                           title,
	                           description,
	                           buttonText = "",
	                           onButtonClick,
	                           className = "",
	                           type = "",
	                           showButton = true,
	                           showCloseIcon = true,
	                           children,
	                           descriptionColor = "inherit",
	                           buttonVariant = "glass" // Добавляем пропс для variant кнопки
                           }) => {
	
	const handleButtonClick = () => {
		if (onButtonClick) {
			onButtonClick();
		} else {
			onClose();
		}
	};
	
	return (
		<Modal
			className={`ModalLogin ModalLogin--${type} ${className}`}
			open={open}
			onClose={onClose}
			space_between={true}
		>
			<ContentView orientation="vertical" space_between={true} style={{height: '100%'}}>
				
				{showCloseIcon && (
					<Layout space_between={true}>
						<CrossIcon onClick={onClose} color="inherit" style={{cursor: 'pointer'}} />
					</Layout>
				)}
				
				<Layout orientation="vertical" gap="20px" style={{marginBottom: '20px'}}>
					<Layout orientation="vertical" gap="10px">
						<Text variant="display">{title}</Text>
						<Text
							variant="header"
							style={{ color: descriptionColor }}
						>
							{description}
						</Text>
					</Layout>
					
					{children}
					
					{showButton && (
						<Button variant={buttonVariant} onClick={handleButtonClick}>
							{buttonText}
						</Button>
					)}
				</Layout>
			</ContentView>
		</Modal>
	);
};
