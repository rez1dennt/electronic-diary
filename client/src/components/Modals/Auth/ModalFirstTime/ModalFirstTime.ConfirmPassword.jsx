import { Input } from "../../../ui/Input/Input.jsx";
import { Layout } from "../../../ui/layout/layout.jsx";
import { Button } from "../../../ui/button/button.jsx";
import { Text } from "../../../ui/text/text.jsx";
import { useState } from "react";

const PasswordConfirm = ({ 
    navigateTo, 
    password,           // ← пароль из менеджера
    onComplete,         // ← колбэк при успешном подтверждении
    isLoading = false   // ← состояние загрузки из менеджера
}) => {
    const [confirmPassword, setConfirmPassword] = useState("");
    const [isMatch, setIsMatch] = useState(true);
    const [localLoading, setLocalLoading] = useState(false);
    
    const handleChange = (e) => {
        const value = e.target.value;
        setConfirmPassword(value);
        setIsMatch(value === password);
    };
    
    const handleSubmit = async () => {
        if (!isMatch || !confirmPassword || isLoading || localLoading) return;
        
        setLocalLoading(true);
        try {
            // Вызываем колбэк для создания аккаунта
            if (onComplete) {
                await onComplete();
            } else {
                // Запасной вариант - навигация
                navigateTo("main");
            }
        } catch (error) {
            console.error('Ошибка подтверждения:', error);
        } finally {
            setLocalLoading(false);
        }
    };
    
    const isButtonDisabled = !isMatch || !confirmPassword || isLoading || localLoading;
    const buttonText = localLoading || isLoading ? "Создаем аккаунт..." : "Создать аккаунт";
    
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
                    disabled={isLoading || localLoading}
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
            
            {/* Кнопка создания аккаунта */}
            <Button
                onClick={handleSubmit}
                disabled={isButtonDisabled}
            >
                {buttonText}
            </Button>
        
        </Layout>
    );
};

export default PasswordConfirm;