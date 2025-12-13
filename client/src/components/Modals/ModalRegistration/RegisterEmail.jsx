import { Input } from "../../ui/Input/Input.jsx";
import { Layout } from "../../ui/layout/layout";
import { Button } from "../../ui/button/button";
import { Text } from "../../ui/text/text";

const RegisterEmail = ({ navigateTo, email, onEmailChange, isEmailTaken }) => {
	return (
		<Layout orientation="vertical" gap="10px">
			
			{/* Текст "Почта занята" обычного цвета */}
			{isEmailTaken && (
				<Text variant="title">
					Почта занята
				</Text>
			)}
			
			<Input
				variant="display"
				placeholder="ваша@почта"
				type="email"
				value={email}
				onChange={e => onEmailChange(e.target.value)}
				style={{
					color: isEmailTaken ? "var(--color-red)" : "inherit",
				}}
			/>
			
		
			<Text marginBottom  = "30px" color="var(--color-gray)" variant="title">
				Укажите ваш актуальный почтовый ящик
			</Text>
			
			<Button onClick={() => navigateTo("RegisterPassword")} variant="glass">
				Продолжить
			</Button>
		</Layout>
	);
};

export default RegisterEmail;
