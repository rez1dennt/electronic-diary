import { useState, useEffect } from "react";
import { Button } from "../../ui/button/button.jsx";
import { Input } from "../../ui/Input/Input.jsx";
import { Layout } from "../../ui/layout/layout.jsx";
import { Text } from "../../ui/text/text.jsx";

export const GroupSize = ({ navigateTo, groupSize, onGroupSizeChange }) => {
	const [error, setError] = useState("");
	const [touched, setTouched] = useState(false);
	
	useEffect(() => {
		if (touched && groupSize) {
			const size = parseInt(groupSize);
			if (isNaN(size) || size <= 0) {
				setError("Введите корректное число больше 0");
			} else if (size > 100) {
				setError("Слишком большое число. Максимум 40 студентов");
			} else {
				setError("");
			}
		}
	}, [groupSize, touched]);
	
	const handleInputChange = (value) => {
		// Оставляем только цифры
		const numbersOnly = value.replace(/\D/g, '');
		setTouched(true);
		
		if (onGroupSizeChange) {
			onGroupSizeChange(numbersOnly);
		}
	};
	
	const handleSubmit = () => {
		const size = parseInt(groupSize);
		if (!groupSize || isNaN(size) || size <= 0 || size > 100 || size < 5) {
			setError("Введите корректное число от 5 до 100");
			return;
		}
		navigateTo('CreateSubgroups'); // или 'nextStep'
	};
	
	const handleKeyPress = (e) => {
		if (e.key === 'Enter' && !error && groupSize) {
			handleSubmit();
		}
	};
	
	return (
		<Layout orientation="vertical" gap="30px">
			<Layout orientation="vertical" gap="15px">
				{/* Заголовок */}
				
				
				{/* Поле для ввода количества */}
				<Layout orientation="vertical" gap="10px">
					<Input
						variant="display"
						placeholder="Сколько студентов в группе?"
						value={groupSize || ""}
						onChange={(e) => handleInputChange(e.target.value)}
						onKeyPress={handleKeyPress}
						type="text"
						inputMode="numeric"
						autoFocus
					/>
					
					{/* Отображение ошибок */}
					{error && (
						<Text variant="caption" color="error" style={{ textAlign: "center" }}>
							{error}
						</Text>
					)}
					
				
						<Text variant="title" dimmed={true} style={{ textAlign: "center" }}>
							Только число
						</Text>
					
				</Layout>
			</Layout>
			
			{/* Кнопка Продолжить */}
			<Button
				onClick={handleSubmit}
				disabled={!groupSize || !!error}
				variant="primary"
			>
				Продолжить
			</Button>
		</Layout>
	);
};