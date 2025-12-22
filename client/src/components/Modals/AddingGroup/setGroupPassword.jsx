import { useState, useMemo } from "react";
import { Layout } from "../../ui/layout/layout";
import { Button } from "../../ui/button/button";
import { Text } from "../../ui/text/text";
import { Input } from "../../ui/Input/Input";
import { CheckerRequirements, Requirement } from "../../ui/CheckerReuirements/CheckerRequirements";

const SetGroupPassword = ({ navigateTo, password, onPasswordChange }) => {
	const [hasStartedTyping, setHasStartedTyping] = useState(false);

	const handleChange = (e) => {
		const value = e.target.value.replace(/[а-яА-ЯёЁ]/g, "");
		onPasswordChange(value);

		if (!hasStartedTyping && value.length > 0) {
			setHasStartedTyping(true);
		}
	};

	// Условия
	const requirements = {
		minLength: password.length >= 8,
		upper: /[A-Z]/.test(password),
		lower: /[a-z]/.test(password),
		digit: /\d/.test(password),
		special: /[!@#$%^&*()_+\-=[\]{};':"\\|,.<>/?]/.test(password),
	};

	// Валидность
	const isValid = useMemo(() => {
		return Object.values(requirements).every(Boolean);
	}, [password]);

	// Что показывать
	const shouldShowHint = password === "" || isValid;

	return (
		<Layout orientation="vertical" gap="30px">
			<Layout orientation="vertical" gap="10px">
				<Input
					variant="display"
					placeholder="Придумайте пароль группы"
					type="password"
					value={password}
					onChange={handleChange}
					autoFocus
				/>

				<Layout orientation="vertical" gap="5px">
					{shouldShowHint ? (
						<Text dimmed variant="header">
							Сообщайте его только своим одногруппникам
						</Text>
					) : (
						<CheckerRequirements>
							<Requirement onCheck={() => requirements.minLength}>
								Минимум 8 символов
							</Requirement>

							<Requirement onCheck={() => requirements.upper}>
								Хотя бы одна заглавная буква
							</Requirement>

							<Requirement onCheck={() => requirements.lower}>
								Хотя бы одна строчная буква
							</Requirement>

							<Requirement onCheck={() => requirements.digit}>
								Хотя бы одна цифра
							</Requirement>

							<Requirement onCheck={() => requirements.special}>
								Хотя бы один спецсимвол (!@#$%…)
							</Requirement>
						</CheckerRequirements>
					)}
				</Layout>
			</Layout>

			<Button
				onClick={() => isValid && navigateTo("ConfirmPasswordGroup")}
				disabled={!isValid}
				variant={isValid ? "primary" : "disabled"}
			>
				Продолжить
			</Button>
		</Layout>
	);
};

export default SetGroupPassword;
