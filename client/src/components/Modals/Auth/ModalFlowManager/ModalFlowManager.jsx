import { useState } from 'react';
import ModalLogin from '../ModalLogin/ModalLogin.General';
import { AuthServiceInstance } from '../../../../api/services/authService';
import { DatabaseManager } from '../../../Plugins/Storage/DatabaseManager';

export const AuthFlowManager = () => {
    const [currentModal, setCurrentModal] = useState('login');
    const [loginInitialView, setLoginInitialView] = useState('platforms');

    const handlePlatformAuth = async (platform, platformData) => {
        await DatabaseManager.set('keys', 'platform', platform);
        await DatabaseManager.set('keys', 'platformData', platformData || {});

        const token = await DatabaseManager.get('keys', 'auth_token') || -1;
        const res = await AuthServiceInstance.checkSession(token, platform);

        if (res.success && !res.needsCode) {
            window.location.href = '/account';
        } else if (res.needsCode) {
            await DatabaseManager.set('keys', 'login_token', res.token);
            await DatabaseManager.set('keys', 'login_code', res.code);
            setLoginInitialView('code'); // Устанавливаем начальный вид
            setCurrentModal('login'); // сразу открываем код
        }
    };

    return <ModalLogin open={currentModal === 'login'} onPlatformAuth={handlePlatformAuth} initialView={loginInitialView}/>;
};
