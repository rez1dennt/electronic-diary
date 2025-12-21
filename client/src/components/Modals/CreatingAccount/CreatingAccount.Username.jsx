import { Input } from "../../ui/Input/Input.jsx";
import { Layout } from "../../ui/layout/layout.jsx";
import { Button } from "../../ui/button/button.jsx";
import { Text } from "../../ui/text/text.jsx";
import { CheckerRequirements, Requirement } from "../../ui/CheckerReuirements/CheckerRequirements.jsx";
import { useState, useMemo } from "react";

const Username = ({ navigateTo, name, onNameChange }) => {
    const [hasStartedTyping, setHasStartedTyping] = useState(false);

    const handleChange = (e) => {
        const value = e.target.value.replace(/[а-яА-ЯёЁ]/g, ""); // Блокировка русских букв
        onNameChange(value);
        
        if (!hasStartedTyping && value.length > 0) {
            setHasStartedTyping(true);
        }
    };

    // Проверяем валидность username
    const isValid = useMemo(() => {
        const englishOnly = /^[a-zA-Z]+$/; // Только английские буквы
        const isValidLength = name.length >= 3 && name.length <= 20;
        
        return englishOnly.test(name) && isValidLength;
    }, [name]);

    // Что показывать:
    const shouldShowText = name === '' || isValid;

    // Функция для отправки запроса на сервер
    const handleContinue = () => {
        if (isValid) {
            // Здесь будет запрос на сервер для проверки занятости
            console.log('Проверяем занятость username:', name);
            
            // Если всё ок - переходим дальше
            navigateTo("password");
        }
    };

    return (
        <Layout orientation="vertical" gap="30px">
            <Layout orientation="vertical" gap="10px">
                <Input
                    variant="display"
                    placeholder="никнейм"
                    type="text"
                    value={name}
                    onChange={handleChange}
                    autoFocus
                />
                
                <Layout orientation="vertical" gap="5px">
                    {shouldShowText ? (
                        <Text color="var(--color-gray)" variant="title">
                            Придумайте имя, по которому вас можно будет найти
                        </Text>
                    ) : (
                        <CheckerRequirements>
                            <Requirement
                                onCheck={() => /^[a-zA-Z]+$/.test(name)}
                            >
                                Только английские буквы
                            </Requirement>

                            <Requirement
                                onCheck={() => name.length >= 3 && name.length <= 20}
                            >
                                От 3 до 20 символов
                            </Requirement>
                        </CheckerRequirements>
                    )}
                </Layout>
            </Layout>
            
            <Button
                onClick={handleContinue}
                disabled={!isValid}
            >
                Продолжить
            </Button>
        </Layout>
    );
};

export default Username;