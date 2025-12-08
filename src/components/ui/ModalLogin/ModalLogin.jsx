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
	                           buttonVariant = "glass",
	                           extraHeaderContent,
	                           contentAfterButton, // новый проп для контента после кнопки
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
			<ContentView orientation="vertical" space_between={true} style={{ height: '100%' }}>
				<Layout space_between={true} alignItems="center" style={{ minHeight: '40px' }}>
					{showCloseIcon ? (
						<CrossIcon onClick={onClose} color="inherit" style={{ cursor: 'pointer' }} />
					) : (
						<div />
					)}
					{extraHeaderContent && extraHeaderContent}
				</Layout>
				
				{/* Основной контент */}
				<Layout orientation="vertical" gap="20px" style={{ marginBottom: '20px' }}>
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
					
					{/* Контент после кнопки */}
					{contentAfterButton && (
						<div className="ModalLogin__afterButton">
							{contentAfterButton}
						</div>
					)}
				</Layout>
			</ContentView>
		</Modal>
	);
};

