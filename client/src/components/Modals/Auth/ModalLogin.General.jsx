import React from 'react';
import Platforms from "./ModalLogin.Platforms.jsx";
import Code from "./ModalLogin.Code.jsx";
import { useModalActions } from '../../../context/modalContext.jsx';
import { useModalData } from '../../../hook/useModalData.jsx';
import { AuthServiceInstance } from '../../../api/services/authService.jsx';
import { DatabaseManager } from '../../Plugins/Storage/DatabaseManager.jsx';
import { CookieManager } from '../../Plugins/Storage/CookieManager.jsx';

const ModalLogin = ({ data, close, step }) => {
    const { nextStep, backStep } = useModalActions();
    const { getData, setData, getField, setField } = useModalData();

    const handlePlatformAuth = async (platform) => {
        try {
            // Проверяем сессию
            // const token = CookieManager.get("session_token") || -1;
            const token = await DatabaseManager.get("keys", "session_token") || -1;
            const res = await AuthServiceInstance.checkSession(token, platform);

            if (res.success && !res.needsCode) {
                // Если не нужен код, сразу переходим в аккаунт
                window.location.href = '/account';
                close();
            } else if (res.needsCode) {
                // Сохраняем токен и код В КОНТЕКСТЕ
                setData({
                    ...getData(),
                    login_token: res.token,
                    login_code: res.code,
                    platform: platform
                });
                
                // Переходим к шагу с кодом
                nextStep();
            }
        } catch (error) {
            console.error('Auth error:', error);
            // Можно добавить уведомление об ошибке
        }
    };

    const handleClose = () => {
        // Очищаем временные данные в контексте при закрытии
        setField('login_token', null);
        setField('login_code', null);
        setField('platform', null);
        close();
    };

    const handleBackToPlatforms = () => {
        // Очищаем временные данные в контексте при возврате
        setField('login_token', null);
        setField('login_code', null);
        setField('platform', null);
        backStep();
    };

    const steps = [
        <Platforms 
            onPlatformAuth={handlePlatformAuth}
        />,
        <Code 
            close={handleClose}
            onBack={handleBackToPlatforms}
        />
    ];

    // Получаем текущий шаг
    const CurrentStep = steps[step] || steps[0];

    return (
        <div>
            {CurrentStep}
        </div>
    );
};

// Устанавливаем количество шагов для модального окна
ModalLogin.maxSteps = 2;

export default ModalLogin;