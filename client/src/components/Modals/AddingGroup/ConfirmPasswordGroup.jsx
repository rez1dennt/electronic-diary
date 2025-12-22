import { useState, useEffect } from "react";
import { Button } from "../../ui/button/button.jsx";
import { Input } from "../../ui/Input/Input.jsx";
import { Layout } from "../../ui/layout/layout.jsx";
import { Text } from "../../ui/text/text.jsx";

export const ConfirmPasswordGroup = ({ navigateTo, password, onConfirm,  }) => {
	const [confirmPassword, setConfirmPassword] = useState("");
	const [error, setError] = useState("");
	const [showPassword, setShowPassword] = useState(false);
	
	useEffect(() => {
		if (confirmPassword) {
			if (confirmPassword !== password) {
				setError("Пароли не совпадают");
			} else {
				setError("");
			}
		} else {
			setError("");
		}
	}, [confirmPassword, password]);
	
	const handleSubmit = () => {
		if (confirmPassword === password) {
			if (onConfirm) {
				onConfirm();
			} else {

				navigateTo('CreateSubgroups');
			}
		} else {
			setError("Пароли не совпадают");
		}
	};
	
	const handleKeyPress = (e) => {
		if (e.key === 'Enter' && confirmPassword && !error) {
			handleSubmit();
		}
	};
	
	return (
		<Layout orientation="vertical" gap="30px">
			<Layout orientation="vertical" gap="15px">
			
				
				
				{/* Поле для подтверждения пароля */}
				<Layout orientation="vertical" gap="10px">
					<Layout orientation="horizontal" gap="10px" style={{ alignItems: "flex-end" }}>
						<Input
							variant="display"
							placeholder="Повторите пароль"
							value={confirmPassword}
							onChange={(e) => setConfirmPassword(e.target.value)}
							onKeyPress={handleKeyPress}
							type={showPassword ? "text" : "password"}
							style={{ flex: 1 }}
							autoFocus
						/>
						<Button
							onClick={() => setShowPassword(!showPassword)}
							variant="secondary"
							size="small"
							style={{
								whiteSpace: "nowrap",
								padding: "8px 12px",
								minWidth: "80px"
							}}
						>
						</Button>
					</Layout>
					
					{/* Отображение ошибок */}
					{error && (
						<Text variant="caption" color="error">
							{error}
						</Text>
					)}
					
				
					<Text variant="header" dimmed={true}>
						Проверяем, как запомнили
					</Text>
				</Layout>
			</Layout>
			
		
			<Layout orientation="horizontal" gap="15px">
				<Button
					
					onClick={handleSubmit}
					disabled={!confirmPassword || confirmPassword !== password}
					variant="primary"
					style={{ flex: 1 }}
				>
					Подтвердить
				</Button>
			</Layout>
		</Layout>
	);
};