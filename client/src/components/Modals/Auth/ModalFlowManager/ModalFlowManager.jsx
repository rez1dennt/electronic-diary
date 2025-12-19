// AuthFlowManager.jsx (дополненный)
import { useState } from 'react';
import ModalLogin from '../ModalLogin/ModalLogin.General';
import ModalFirstTime from '../ModalFirstTime/ModalFirstTime.General';

export const AuthFlowManager = () => {
    const [currentModal, setCurrentModal] = useState('login');
    const [authData, setAuthData] = useState({
        // Данные для регистрации
        platform: null,
        platformData: {},
        username: '',
        password: '',
        // Данные для логина по паролю
        loginPassword: '',
        role: '',
    });

    // Общая функция обновления данных
    const updateAuthData = (field, value) => {
        setAuthData(prev => ({
            ...prev,
            [field]: value
        }));
    };

    // 1. Обработчик выбора платформы
    const handlePlatformAuth = async (platform, platformData) => {
        updateAuthData('platform', platform);
        updateAuthData('platformData', platformData || {});
        
        // TODO: Проверка через API
        const hasExistingAccount = false;
        
        if (hasExistingAccount) {
            // await api.loginWithPlatform(platform, platformData);
            window.location.href = '/account';
        } else {
            setCurrentModal('firstTime');
        }
    };

    // 2. Обработчик логина по паролю (со второй страницы Platforms)
    const handlePasswordLogin = async () => {
        console.log('Логин по паролю:', {
            email: authData.email,
            password: authData.loginPassword
        });
        // TODO: Реальный API вызов
    };

    // 3. Регистрация нового пользователя
    const handleRegistrationComplete = async (username, password) => {
        console.log('Создание аккаунта:', {
            platform: authData.platform,
            platformData: authData.platformData,
            username,
            password
        });
        // TODO: API создание аккаунта
    };

    // 4. Пользователь не первый раз
    const handleNotFirstTime = () => {
        setCurrentModal('login');
    };

    return (
        <>
            <ModalLogin
                open={currentModal === 'login'}
                onPlatformAuth={handlePlatformAuth}
                // Передаем данные для входа по паролю
                formData={{
                    password: authData.loginPassword,
                    role: authData.role
                }}
                onFormDataUpdate={updateAuthData}
            />

            <ModalFirstTime
                open={currentModal === 'firstTime'}
                onRegistrationComplete={handleRegistrationComplete}
                onNotFirstTime={handleNotFirstTime}
                platformData={authData.platformData}
                platform={authData.platform}
                // Данные формы регистрации
                formData={{
                    username: authData.username,
                    password: authData.password
                }}
                onFormDataUpdate={updateAuthData}
            />
        </>
    );
};