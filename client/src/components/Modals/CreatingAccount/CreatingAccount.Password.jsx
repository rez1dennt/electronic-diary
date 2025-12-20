import { Input } from "../../ui/Input/Input.jsx";
import { Layout } from "../../ui/layout/layout.jsx";
import { Button } from "../../ui/button/button.jsx";
import { Text } from "../../ui/text/text.jsx";
import { CheckerRequirements, Requirement } from "../../ui/CheckerReuirements/CheckerRequirements.jsx";
import { useState, useMemo } from "react";

const Password = ({ navigateTo, password, onPasswordChange }) => {
    const [hasStartedTyping, setHasStartedTyping] = useState(false);

    const handleChange = (e) => {
        const value = e.target.value.replace(/[а-яА-ЯёЁ]/g, "");
        onPasswordChange(value);
        
        // Отмечаем, что пользователь начал вводить
        if (!hasStartedTyping && value.length > 0) {
            setHasStartedTyping(true);
        }
    };

    // Проверяем валидность пароля
    const isValid = useMemo(() => {
        return password.length >= 8 && /[0-9]/.test(password);
    }, [password]);

    // Что показывать:
    // 1. Если пароль пустой → показываем текст
    // 2. Если пароль не пустой И валидный → показываем текст  
    // 3. Если пароль не пустой И НЕ валидный → показываем требования
    const shouldShowText = password === '' || isValid;

    return (
        <Layout orientation="vertical" gap="30px">
            <Layout orientation="vertical" gap="10px">
                <Input
                    variant="display"
                    placeholder="Придумайте пароль"
                    type="password"
                    value={password}
                    onChange={handleChange}
                    autoFocus
                />
                
                <Layout orientation="vertical" gap="5px">
                    {shouldShowText ? (
                        <Text color="var(--color-gray)" variant="title">
                            Никому не сообщайте свой пароль
                        </Text>
                    ) : (
                        <CheckerRequirements>
                            <Requirement
                                onCheck={() => password.length >= 8}
                            >
                                Минимум 8 символов
                            </Requirement>

                            <Requirement
                                onCheck={() => /[0-9]/.test(password)}
                            >
                                Хотя бы одна цифра
                            </Requirement>
                        </CheckerRequirements>
                    )}
                </Layout>
            </Layout>
            
            <Button
                onClick={() => {
                    if (isValid) navigateTo("confirmPassword");
                }}
                disabled={!isValid}
            >
                Продолжить
            </Button>
        </Layout>
    );
};

export default Password;