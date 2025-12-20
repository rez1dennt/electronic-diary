// hooks/useAuthStore.js
import { useState, useEffect, useCallback } from 'react';
import { DatabaseManager } from '../../components/Plugins/Storage/DatabaseManager';
import { AuthServiceInstance } from '../services/AuthService';

export const useAuthStore = () => {
    const [authState, setAuthState] = useState({
        status: 'idle', // 'idle' | 'checking' | 'needsCode' | 'authenticated' | 'error'
        user: null,
        loginData: null,
        error: null
    });

    // Проверяем существующую сессию при загрузке
    useEffect(() => {
        checkExistingSession();
    }, []);

    const checkExistingSession = useCallback(async () => {
        setAuthState(prev => ({ ...prev, status: 'checking' }));
        
        try {
            const authToken = DatabaseManager.get("keys", "auth_token");
            
            if (!authToken || authToken === -1) {
                setAuthState({ status: 'idle', user: null, loginData: null, error: null });
                return;
            }

            const result = await AuthServiceInstance.checkSession(authToken, 'telegram');
            
            if (result.success && !result.needsCode) {
                setAuthState({
                    status: 'authenticated',
                    user: result.user,
                    loginData: null,
                    error: null
                });
            } else {
                // Токен устарел
                DatabaseManager.remove("keys", "auth_token");
                setAuthState({ status: 'idle', user: null, loginData: null, error: null });
            }
        } catch (error) {
            setAuthState({
                status: 'error',
                user: null,
                loginData: null,
                error: error.message
            });
        }
    }, []);

    const startPlatformAuth = useCallback(async (platform, platformData) => {
        setAuthState(prev => ({ ...prev, status: 'checking' }));
        
        try {
            // Очищаем предыдущие данные
            DatabaseManager.remove("keys", "login_token");
            DatabaseManager.remove("keys", "login_code");
            
            const result = await AuthServiceInstance.checkSession(-1, platform);
            
            if (result.success && !result.needsCode) {
                // Уже аутентифицирован
                setAuthState({
                    status: 'authenticated',
                    user: result.user,
                    loginData: null,
                    error: null
                });
                return { redirectTo: '/account' };
            } else if (result.needsCode) {
                // Нужен код
                setAuthState({
                    status: 'needsCode',
                    user: null,
                    loginData: {
                        token: result.token,
                        code: result.code,
                        platform
                    },
                    error: null
                });
                return { needsCode: true };
            }
        } catch (error) {
            setAuthState({
                status: 'error',
                user: null,
                loginData: null,
                error: error.message
            });
            throw error;
        }
    }, []);

    const startConfirmationCheck = useCallback((token, onConfirmed) => {
        const interval = setInterval(async () => {
            try {
                const response = await AuthServiceInstance.checkConfirm(token);
                if (response.confirmed) {
                    clearInterval(interval);
                    
                    const authToken = DatabaseManager.get("keys", "auth_token");
                    if (authToken && authToken !== -1) {
                        const userResult = await AuthServiceInstance.checkSession(authToken, 'telegram');
                        if (userResult.success && userResult.user) {
                            setAuthState({
                                status: 'authenticated',
                                user: userResult.user,
                                loginData: null,
                                error: null
                            });
                            onConfirmed?.();
                        }
                    }
                }
            } catch (error) {
                console.error('Confirmation check failed:', error);
            }
        }, 2000);

        return () => clearInterval(interval);
    }, []);

    const logout = useCallback(() => {
        DatabaseManager.remove("keys", "auth_token");
        DatabaseManager.remove("keys", "login_token");
        DatabaseManager.remove("keys", "login_code");
        setAuthState({ status: 'idle', user: null, loginData: null, error: null });
    }, []);

    return {
        authState,
        checkExistingSession,
        startPlatformAuth,
        startConfirmationCheck,
        logout
    };
};