import { Input } from "../../ui/Input/Input.jsx";
import { Layout } from "../../ui/layout/layout.jsx";
import { Button } from "../../ui/button/button.jsx";
import { Text } from "../../ui/text/text.jsx";
import { useState, useMemo, useEffect } from "react";
import { AccountServiceInstance } from "../../../api/services/accountService.jsx"; 
import { useAuth } from "../../../hook/useAuth.jsx";
import { DatabaseManager } from "../../Plugins/Storage/DatabaseManager.jsx";
import { decryptKeyWithPassword } from "../../../api/services/cryptoService.jsx"

const ConfirmPassword = ({ navigateTo, username, password, onPasswordChange, originalPassword }) => {
    const {token} = useAuth();
    
    const handleChange = (e) => {
        const value = e.target.value;
        onPasswordChange(value);
    };

    // Проверяем совпадение паролей
    const isValid = useMemo(() => {
        return password === originalPassword && password.length > 0;
    }, [password, originalPassword]);

    const handleRegistration = async () => {
        if (!isValid) return;
        
        try {
            const result = await AccountServiceInstance.createAccount(token, username, password);
            
            if (result.success) {
                console.log("✅ Регистрация завершена!");
                // Можно вызвать callback для родительского компонента
                // Например: onRegistrationComplete?.();
                const keyHex = await decryptKeyWithPassword(
                    result.key,
                    password,
                    result.salt,
                    result.iv
                );

                console.log(keyHex);
                await DatabaseManager.set("keys", "account_key", keyHex)

                
                // Переход на другую страницу через 2 секунды
                // setTimeout(() => {
                //     //
                // }, 2000);
            } else {
                setError(result.error || "Ошибка регистрации");
            }
        } catch (err) {
            console.error("❌ Ошибка при регистрации:", err);
        } finally {
        }
    };
    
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
                        handleRegistration()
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