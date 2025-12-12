import { Input } from "../../ui/Input/Input.jsx";
import { Layout } from "../../ui/layout/layout";
import { Button } from "../../ui/button/button.jsx";
import { Text } from "../../ui/text/text";
import { useState } from "react";

const RegisterPasswordConfirm = ({ navigateTo, password }) => {
	const [confirmPassword, setConfirmPassword] = useState("");
	const [isMatch, setIsMatch] = useState(true);
	
	const handleChange = (e) => {
		const value = e.target.value;
		setConfirmPassword(value);
		setIsMatch(value === password); // проверяем совпадение
	};
	
	return (
		<Layout orientation="vertical" gap="10px">
			
			{/* Повтор пароля */}
			<Layout orientation="vertical">
				<Input
					variant="display"
					placeholder="Повторите пароль"
					type="password"
					value={confirmPassword}
					onChange={handleChange}
				/>
			</Layout>
			
			{/* Подсказка / ошибка */}
			<Text
				marginBottom="30px"
				color={isMatch ? "var(--color-gray)" : "red"}
				variant="title"
			>
				{isMatch ? "Проверяем, как запомнили" : "Пароли не совпадают"}
			</Text>
			
			{/* Кнопка */}
			<Button
				onClick={() => {
					if (isMatch && confirmPassword) navigateTo("RegisterCheckEmail");
				}}
				variant="glass"
			>
				Продолжить
			</Button>
		
		</Layout>
	);
};

export default RegisterPasswordConfirm;
