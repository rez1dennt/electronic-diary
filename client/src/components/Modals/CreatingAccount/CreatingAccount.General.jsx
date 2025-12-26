import React, { useEffect } from 'react';
import { useModalActions } from '../../../context/modalContext';
import { useModalData } from '../../../hook/useModalData';
import { AccountServiceInstance } from '../../../api/services/accountService.jsx';
import { DatabaseManager } from '../../Plugins/Storage/DatabaseManager.jsx';
import { Layout } from '../../ui/layout/layout.jsx';
import { Text } from '../../ui/text/text.jsx';
import { Button } from '../../ui/button/button.jsx';
import { Input } from '../../ui/Input/Input.jsx';
import { CheckerRequirements, Requirement } from '../../ui/CheckerReuirements/CheckerRequirements.jsx';
import { decryptPrivateKeyWithPassword } from '../../../api/services/cryptoService.jsx';

const ModalCreatingAccount = ({ data, close, step, maxSteps }) => {
    const { nextStep, backStep } = useModalActions();
    const { getData, setData, getField, setField } = useModalData();

    // Инициализация данных при первом рендере
    useEffect(() => {
        const currentData = getData() || {};
        if (!currentData.initialized) {
            setData({
                initialized: true,
                username: '',
                password: '',
                confirmPassword: '',
                email: ''
            });
        }
    }, []);

    const updateRegistrationData = (field, value) => {
        setField(field, value);
    };

    const handleStartContinue = () => {
        nextStep();
    };

    const handleUsernameContinue = () => {
        if (isValidUsername(getField('username') || '')) {
            nextStep();
        }
    };

    const handlePasswordContinue = () => {
        if (isValidPassword(getField('password') || '')) {
            nextStep();
        }
    };

    const handleConfirmPassword = async () => {
        const password = getField('password');
        const confirmPassword = getField('confirmPassword');
        
        if (password === confirmPassword && password.length > 0) {
            try {
                const result = await AccountServiceInstance.createAccount(
                    getField('username'), 
                    password
                );
                
                if (result.success) {
                    console.log("✅ Регистрация завершена!");

                    const enc_key = await DatabaseManager.get("keys", "account_enc_key")
                    const enc_iv = await DatabaseManager.get("keys", "account_iv")
                    const enc_salt = await DatabaseManager.get("keys", "account_salt")
            
                    const key = await decryptPrivateKeyWithPassword(enc_key, enc_iv, password, enc_salt);
            
                    if (key) {
                        await DatabaseManager.set("data", "private_key", key)
                    }
                    
                    // Перезагружаем страницу для обновления состояния
                    window.location.reload();
                } else {
                    console.error("Ошибка регистрации:", result.error);
                }
            } catch (err) {
                console.error("❌ Ошибка при регистрации:", err);
            }
        }
    };

    // Вспомогательные функции валидации
    const isValidUsername = (username) => {
        const englishOnly = /^[a-zA-Z]+$/;
        const isValidLength = username.length >= 3 && username.length <= 20;
        return englishOnly.test(username) && isValidLength;
    };

    const isValidPassword = (password) => {
        return password.length >= 8 && /[0-9]/.test(password);
    };

    const passwordsMatch = (password, confirmPassword) => {
        return password === confirmPassword && password.length > 0;
    };

    // Рендер текущего шага
    const renderCurrentStep = () => {
        switch(step) {
            case 0: // Начальный экран
                return (
                    <Layout orientation="vertical" gap="30px">
                        <Layout orientation="vertical" gap="10px">
                            <Text variant="display">
                                {"Осталось\nчуть-чуть..."}
                            </Text>
                            <Text marginBottom="30px" color="var(--color-gray)" variant="title">
                                Пожалуйста, заполните важные данные для последующего использования
                            </Text>
                        </Layout>
                        <Button onClick={handleStartContinue}>
                            Продолжить
                        </Button>
                    </Layout>
                );
                
            case 1: // Имя пользователя
                return (
                    <Layout orientation="vertical" gap="30px">
                        <Layout orientation="vertical" gap="10px">
                            <Input
                                variant="display"
                                placeholder="никнейм"
                                type="text"
                                value={getField('username') || ''}
                                onChange={(e) => {
                                    const value = e.target.value.replace(/[а-яА-ЯёЁ]/g, "");
                                    updateRegistrationData("username", value);
                                }}
                                autoFocus
                            />
                            
                            <UsernameValidation 
                                username={getField('username') || ''}
                            />
                        </Layout>
                        
                        <Button
                            onClick={handleUsernameContinue}
                            disabled={!isValidUsername(getField('username') || '')}
                        >
                            Продолжить
                        </Button>
                    </Layout>
                );
                
            case 2: // Пароль
                return (
                    <Layout orientation="vertical" gap="30px">
                        <Layout orientation="vertical" gap="10px">
                            <Input
                                variant="display"
                                placeholder="Придумайте пароль"
                                type="password"
                                value={getField('password') || ''}
                                onChange={(e) => {
                                    const value = e.target.value.replace(/[а-яА-ЯёЁ]/g, "");
                                    updateRegistrationData("password", value);
                                }}
                                autoFocus
                            />
                            
                            <PasswordValidation 
                                password={getField('password') || ''}
                            />
                        </Layout>
                        
                        <Button
                            onClick={handlePasswordContinue}
                            disabled={!isValidPassword(getField('password') || '')}
                        >
                            Продолжить
                        </Button>
                    </Layout>
                );
                
            case 3: // Подтверждение пароля
                return (
                    <Layout orientation="vertical" gap="30px">
                        <Layout orientation="vertical" gap="10px">
                            <Input
                                variant="display"
                                placeholder="Повторите пароль"
                                type="password"
                                value={getField('confirmPassword') || ''}
                                onChange={(e) => {
                                    updateRegistrationData("confirmPassword", e.target.value);
                                }}
                                autoFocus
                            />
                            
                            <PasswordMatchValidation 
                                password={getField('password') || ''}
                                confirmPassword={getField('confirmPassword') || ''}
                            />
                        </Layout>
                        
                        <Button
                            onClick={handleConfirmPassword}
                            disabled={!passwordsMatch(
                                getField('password') || '', 
                                getField('confirmPassword') || ''
                            )}
                        >
                            Завершить регистрацию
                        </Button>
                    </Layout>
                );
                
            default:
                return null;
        }
    };

    return (
        <div>
            {renderCurrentStep()}
        </div>
    );
};

// Вспомогательные компоненты для валидации
const UsernameValidation = ({ username }) => {
    const shouldShowText = username === '' || isValidUsername(username);
    
    if (shouldShowText) {
        return (
            <Text color="var(--color-gray)" variant="title">
                Придумайте имя, по которому вас можно будет найти
            </Text>
        );
    }
    
    return (
        <CheckerRequirements>
            <Requirement
                onCheck={() => /^[a-zA-Z]+$/.test(username)}
            >
                Только английские буквы
            </Requirement>
            <Requirement
                onCheck={() => username.length >= 3 && username.length <= 20}
            >
                От 3 до 20 символов
            </Requirement>
        </CheckerRequirements>
    );
};

const PasswordValidation = ({ password }) => {
    const shouldShowText = password === '' || isValidPassword(password);
    
    if (shouldShowText) {
        return (
            <Text color="var(--color-gray)" variant="title">
                Никому не сообщайте свой пароль
            </Text>
        );
    }
    
    return (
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
    );
};

const PasswordMatchValidation = ({ password, confirmPassword }) => {
    if (confirmPassword.length === 0) {
        return (
            <Text color="var(--color-gray)" variant="title">
                Повторите пароль для подтверждения
            </Text>
        );
    }
    
    if (password !== confirmPassword) {
        return (
            <Text color="var(--color-red)" variant="caption">
                Пароли не совпадают
            </Text>
        );
    }
    
    return (
        <Text color="var(--color-green)" variant="caption">
            ✓ Пароли совпадают
        </Text>
    );
};

// Функции валидации
const isValidUsername = (username) => {
    const englishOnly = /^[a-zA-Z]+$/;
    const isValidLength = username.length >= 3 && username.length <= 20;
    return englishOnly.test(username) && isValidLength;
};

const isValidPassword = (password) => {
    return password.length >= 8 && /[0-9]/.test(password);
};

const passwordsMatch = (password, confirmPassword) => {
    return password === confirmPassword && password.length > 0;
};

// Устанавливаем количество шагов
ModalCreatingAccount.maxSteps = 4;

export default ModalCreatingAccount;