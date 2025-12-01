import { useState, useEffect } from "react";
import { Layout } from "../../ui/layout/layout";
import { Button } from "../../ui/button/button";
import { Text } from "../../ui/text/text";
import { Input } from "../../ui/Input/Input";

const SetGroupPassword = ({ navigateTo, password, onPasswordChange }) => {
	const [errors, setErrors] = useState([]);
	const [touched, setTouched] = useState(false);
	
	// Базовые требования к паролю
	const validatePassword = (pass) => {
		const newErrors = [];
		
		if (!pass || pass.trim().length === 0) {
			return ["Пароль не может быть пустым"];
		}
		
		if (pass.length < 8) {
			newErrors.push("Минимум 8 символов");
		}
		
		if (!/[A-Z]/.test(pass)) {
			newErrors.push("Хотя бы одна заглавная буква");
		}
		
		if (!/[a-z]/.test(pass)) {
			newErrors.push("Хотя бы одна строчная буква");
		}
		
		if (!/\d/.test(pass)) {
			newErrors.push("Хотя бы одна цифра");
		}
		
		if (!/[!@#$%^&*()_+\-=\[\]{};':"\\|,.<>\/?]/.test(pass)) {
			newErrors.push("Хотя бы один специальный символ (!@#$% и т.д.)");
		}
		
		return newErrors;
	};
	
	// Проверка при изменении пароля
	useEffect(() => {
		if (touched) {
			setErrors(validatePassword(password));
		}
	}, [password, touched]);
	
	const handleInputChange = (value) => {
		if (!touched) {
			setTouched(true);
		}
		onPasswordChange(value);
	};
	
	const handleBlur = () => {
		setTouched(true);
		setErrors(validatePassword(password));
	};
	
	const isPasswordValid = errors.length === 0 && password?.trim();
	
	return (
		<Layout orientation="vertical" gap="30px">
			<Layout orientation="vertical" gap="5px">
				<Input
					variant="display"
					placeholder="Придумайте пароль группы"
					value={password}
					onChange={(e) => handleInputChange(e.target.value)}
					onBlur={handleBlur}
					type="password"
				/>
				
				
				{/* Отображение ошибок */}
				{touched && errors.length > 0 && (
					<Layout orientation="vertical" gap="2px" style={{ marginTop: '10px' }}>
						{errors.map((error, index) => {
							return (
								<Text
									key={index}
									variant="caption"
									color="error"
									style={{display: 'flex', alignItems: 'center', gap: '5px'}}
								>
									• {error}
								</Text>
							);
						})}
					</Layout>
				)}
				
				{/* Подсказка для пользователей */}
				<Text variant="header" dimmed={true} style={{ marginTop: '10px' }}>
					Сообщайте его только своим одногруппникам
				</Text>
			</Layout>
			
			<Button
				onClick={() => navigateTo('ConfirmPasswordGroup')}
				disabled={!isPasswordValid}
				variant={isPasswordValid ? "primary" : "disabled"}
			>
				Продолжить
			</Button>
		</Layout>
	);
};

export default SetGroupPassword;