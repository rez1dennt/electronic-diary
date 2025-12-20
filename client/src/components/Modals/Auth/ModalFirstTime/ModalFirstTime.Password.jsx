import { Input } from "../../../ui/Input/Input.jsx";
import { Layout } from "../../../ui/layout/layout.jsx";
import { Button } from "../../../ui/button/button.jsx";
import { Text } from "../../../ui/text/text.jsx";
import { CheckIcon } from "../../../ui/icons/icons.jsx";
import { useState, useEffect } from "react";

const Password = ({ navigateTo, password, onPasswordChange }) => {
    const [requirements, setRequirements] = useState({
        minLength: false,
        hasNumber: false,
    });
    
    // Проверка требований к паролю
    useEffect(() => {
        setRequirements({
            minLength: password.length >= 8,
            hasNumber: /\d/.test(password),
        });
    }, [password]);
    
    const isValid = requirements.minLength && requirements.hasNumber;
    
    // Функция обработки ввода — запрещаем русские символы
    const handleChange = (e) => {
        const value = e.target.value.replace(/[а-яА-ЯёЁ]/g, ""); // удаляем русские буквы
        onPasswordChange(value);
    };
    
    return (
        <Layout orientation="vertical" gap="10px">
            
            <Input
                variant="display"
                placeholder="Придумайте пароль"
                type="password"
                value={password}
                onChange={handleChange}
            />
            
            <Layout orientation="vertical" gap="5px">
                {isValid ? (
                    <Text color="var(--color-gray)" variant="title">
                        Никому не сообщайте свой пароль
                    </Text>
                ) : (
                    <>
                        <Layout gap="5px" align="center">
                            <CheckIcon size = "small" color={requirements.minLength ? "green" : "inherit"} />
                            <Text variant="caption">Минимум 8 символов</Text>
                        </Layout>
                        <Layout gap="5px" align="center">
                            <CheckIcon size = "small" color={requirements.hasNumber ? "green" : "inherit"} />
                            <Text variant="caption">Хотя бы 1 цифра</Text>
                        </Layout>
                    </>
                )}
            </Layout>
            
            <Button
                onClick={() => {
                    if (isValid) navigateTo("confirmPassword");
                }}
            >
                Продолжить
            </Button>
        
        </Layout>
    );
};

export default Password;
