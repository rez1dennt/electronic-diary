import { Input } from "../../ui/Input/Input.jsx";
import { Layout } from "../../ui/layout/layout.jsx";
import { Button } from "../../ui/button/button.jsx";
import { Text } from "../../ui/text/text.jsx";
import { useState, useMemo } from "react";

const ConfirmPassword = ({ navigateTo, password, onPasswordChange, originalPassword }) => {
    const handleChange = (e) => {
        const value = e.target.value;
        onPasswordChange(value);
    };

    // Проверяем совпадение паролей
    const isValid = useMemo(() => {
        return password === originalPassword && password.length > 0;
    }, [password, originalPassword]);

    return (
        <Layout orientation="vertical" gap="30px">
            <Layout orientation="vertical" gap="10px">
                <Input
                    variant="display"
                    placeholder="Повторите пароль"
                    type="password"
                    value={password}
                    onChange={handleChange}
                    autoFocus
                />
                
                <Layout orientation="vertical" gap="5px">
                    <Text color="var(--color-gray)" variant="title">
                        Повторите пароль для подтверждения
                    </Text>
                    
                    {password.length > 0 && !isValid && (
                        <Text color="var(--color-red)" variant="caption">
                            Пароли не совпадают
                        </Text>
                    )}
                    
                    {isValid && (
                        <Text color="var(--color-green)" variant="caption">
                            ✓ Пароли совпадают
                        </Text>
                    )}
                </Layout>
            </Layout>
            
            <Button
                onClick={() => {
                    if (isValid) {
                        // Здесь будет финальный шаг регистрации
                        console.log("Регистрация завершена!");
                    }
                }}
                disabled={!isValid}
            >
                Завершить регистрацию
            </Button>
        </Layout>
    );
};

export default ConfirmPassword;