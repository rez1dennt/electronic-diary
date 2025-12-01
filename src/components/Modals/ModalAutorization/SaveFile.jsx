// SaveFile.jsx
import { useState, useEffect } from "react";
import { Button } from "../../ui/button/button.jsx";
import { Layout } from "../../ui/layout/layout.jsx";
import { Text } from "../../ui/text/text.jsx";

export const SaveFile = ({ navigateTo, onSave, applyModalBackground }) => {
	// Применяем фон при монтировании
	useEffect(() => {
		if (applyModalBackground) {
			applyModalBackground('#1b1b1b linear-gradient(180deg, rgba(0, 0, 0, 0.2) 0%, rgba(239, 139, 0, 0.2) 100%)');
		}
		
		// Очищаем при размонтировании
		return () => {
			if (applyModalBackground) {
				applyModalBackground('');
			}
		};
	}, [applyModalBackground]);
	
	const handleSubmit = () => {
		if (onSave) {
			onSave();
		}
		
		if (navigateTo) {
			navigateTo('getStarted');
		}
	};
	
	return (
		<Layout orientation="vertical" gap="30px">
			<Layout orientation="vertical" gap="15px">
				{/* Заголовок */}
				<Text variant="display">Сохраните файл</Text>
				
				{/* Основной текст */}
				<Text variant="header" dimmed={true} marginBottom="83px">
					Вся персональные данные хранятся <br/> только у вас, не передавайте файл <br/> третьим лицам.
				</Text>
				
				<Layout orientation="vertical" gap="5px">
					<Text variant="title">
						Файл не удаляйте <br/> Данные не восстанавливаются
					</Text>
				</Layout>
			</Layout>
			
			<Button
				onClick={handleSubmit}
				variant="primary"
			>
				Сохранить
			</Button>
		</Layout>
	);
};