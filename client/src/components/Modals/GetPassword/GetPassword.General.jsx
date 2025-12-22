import { Input } from "../../ui/Input/Input.jsx";
import { Layout } from "../../ui/layout/layout.jsx";
import { Button } from "../../ui/button/button.jsx";
import { Text } from "../../ui/text/text.jsx";
import { CheckerRequirements, Requirement } from "../../ui/CheckerReuirements/CheckerRequirements.jsx";
import { useState, useMemo } from "react";
import { Modal } from "../../ui/ModalView/ModalView.jsx";
import { decryptKeyWithPassword } from "../../../api/services/cryptoService.jsx";
import { DatabaseManager } from "../../Plugins/Storage/DatabaseManager.jsx";

const GetPassword = ({ open = false, onClose, className, ...props }) => {
    const [hasStartedTyping, setHasStartedTyping] = useState(false);
    const [password, setPassword] = useState('');

    const handleCheck = async () => {
        const enc_key = await DatabaseManager.get("keys", "encrypted_account_key")
        const enc_iv = await DatabaseManager.get("keys", "encrypted_account_key_iv")
        const enc_salt = await DatabaseManager.get("keys", "encrypted_account_key_salt")

        const key = await decryptKeyWithPassword(enc_key, enc_iv, password, enc_salt);

        console.log(key)

        if (key) {
            await DatabaseManager.set("keys", "account_key", key)
        }
    }

    const handleChange = (e) => {
        const value = e.target.value.replace(/[а-яА-ЯёЁ]/g, "");
        setPassword(value);
        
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
    const shouldShowText = password === '' || isValid;

    return (
        <Modal
            className={`modalGetPassword ${className}`}
			open={open}
			onClose={onClose}
            {...props}
            >
            <Layout orientation="vertical" gap="30px">
                <Layout orientation="vertical" gap="10px">
                    <Input
                        variant="display"
                        placeholder="Ваш пароль"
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
                        if (isValid) {
                            handleCheck();
                        };
                    }}
                    disabled={!isValid}
                >
                    Продолжить
                </Button>
            </Layout>
        </Modal>
    );
};

export default GetPassword;