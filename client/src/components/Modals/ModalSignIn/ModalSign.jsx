import { Input } from "../../ui/Input/Input.jsx";
import { Layout } from "../../ui/layout/layout";
import { Button } from "../../ui/button/button.jsx";
import { Text } from "../../ui/text/text";

const ModalSign = ({ navigateTo, email, password, onEmailChange, onPasswordChange }) => {
	// проверяем, что хотя бы одно поле заполнено
	const isFilled = (email || "").trim() !== "" || (password || "").trim() !== "";
	
	const handleClick = () => {
		if (!isFilled) {
			// Если оба поля пустые — идем на альтернативный вход
			navigateTo("AlternativeSignIn");
		}
		// Если хотя бы одно поле заполнено — просто «Продолжить», навигация не нужна
	};
	
	return (
		<Layout orientation="vertical" gap="10px">
			
			<Layout orientation="vertical" marginBottom="30px" gap="10px">
				<Input
					variant="display"
					placeholder="ваша@почта"
					type="email"
					value={email || ""}
					onChange={e => onEmailChange && onEmailChange(e.target.value)}
				/>
				<Input
					variant="display"
					placeholder="пароль"
					type="password"
					value={password || ""}
					onChange={e => onPasswordChange && onPasswordChange(e.target.value)}
				/>
			</Layout>
			
			<Button
				onClick={handleClick}
				marginBottom="30px"
				variant="glass"
			>
				{isFilled ? "Продолжить" : "Войти другим способом"}
			</Button>
			
			<Layout align="center" orientation="vertical" gap="20px">
				<Text variant="body">Забыли пароль?</Text>
				<Text cursor="pointer" onClick={() => navigateTo("RegisterEmail")} variant="body">
					Создать аккаунт
				</Text>
			</Layout>
		</Layout>
	);
};

export default ModalSign;
