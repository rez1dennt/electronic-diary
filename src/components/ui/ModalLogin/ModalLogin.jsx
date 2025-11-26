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
	                           type = "", // background модального окна
	                           showButton = true, // показывать/скрывать кнопку
	                           showCloseIcon = true  // показывать/скрывать крестик
                           }) => {
	
	const handleButtonClick = () => {
		if (onButtonClick) {
			onButtonClick();
		} else {
			onClose();
		}
	};
	
	// Функция для обработки переносов
	const renderDescription = () => {
		if (typeof description === 'string' && description.includes('<br/>')) {
			// Разбиваем строку по <br/> и рендерим каждую часть
			const parts = description.split('<br/>');
			return parts.map((part, index) => (
				<Text key={index} variant="header">
					{part}
					{index < parts.length - 1 && <br />}
				</Text>
			));
		}
		
		// Если нет <br/>, просто рендерим как есть
		return <Text variant="header">{description}</Text>;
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
				
				<div style={{flex: 1}}></div>
				
				<Layout orientation="vertical" gap="20px" style={{marginBottom: '20px'}}>
					<Layout orientation="vertical" gap="10px">
						<Text variant="display">{title}</Text>
						{renderDescription()}
					</Layout>
					
					{/* Кнопка рендерится только если showButton = true */}
					{showButton && (
						<Button variant="glass" onClick={handleButtonClick}>
							{buttonText}
						</Button>
					)}
				</Layout>
			</ContentView>
		</Modal>
	);
};