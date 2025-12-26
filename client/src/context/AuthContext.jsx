// context/AuthContext.jsx
import { createContext, useState, useEffect, useCallback, useMemo } from 'react';
import { DatabaseManager } from '../components/Plugins/Storage/DatabaseManager';
import { CookieManager } from '../components/Plugins/Storage/CookieManager';

export const AuthContext = createContext(null);

export const AuthProvider = ({ children }) => {
    const [authState, setAuthState] = useState({
        token: null,
        isAuthenticated: false,
        initialized: false
    });

    // Инициализация при загрузке приложения
    useEffect(() => {
        const initializeAuth = async () => {
            try {
                // Получаем токен из IndexedDB
                // const token = CookieManager.get("session_token");
                const token = await DatabaseManager.get("keys", "session_token");
                
                // Проверяем валидность токена
                const isValidToken = token && token !== "-1" && token !== "null" && token !== "";
                
                if (isValidToken) {
                    setAuthState({
                        token,
                        isAuthenticated: true,
                        initialized: true
                    });
                } else {
                    // Если токен невалиден, очищаем хранилище
                    if (!isValidToken) {
                        await DatabaseManager.delete("keys", "auth_token");
                    }
                    
                    setAuthState({
                        token: null,
                        isAuthenticated: false,
                        initialized: true
                    });
                }
            } catch (error) {
                console.error('Ошибка инициализации авторизации:', error);
                setAuthState({
                    token: null,
                    isAuthenticated: false,
                    initialized: true
                });
            }
        };

        initializeAuth();
    }, []);

    const login = useCallback(async (userData, token) => {
        try {
            // Сохраняем в IndexedDB
            await DatabaseManager.set("keys", "auth_token", token);
            
            // Обновляем состояние
            setAuthState({
                token,
                isAuthenticated: true,
                initialized: true
            });
            
            return { success: true };
        } catch (error) {
            console.error('Ошибка при входе:', error);
            return { success: false, error };
        }
    }, []);

    const logout = useCallback(async () => {
        try {
            // Очищаем IndexedDB
            await DatabaseManager.delete("keys", "auth_token");
            
            // Можно также очистить другие связанные данные
            await DatabaseManager.delete("keys", "selected_group");
            
            setAuthState({
                token: null,
                isAuthenticated: false,
                initialized: true
            });
            
            return { success: true };
        } catch (error) {
            console.error('Ошибка при выходе:', error);
            return { success: false, error };
        }
    }, []);

    // const updateUser = useCallback(async (updatedUserData) => {
    //     try {
    //         // Сохраняем обновленные данные в IndexedDB
    //         await DatabaseManager.set("keys", "user_data", JSON.stringify(updatedUserData));
            
    //         setAuthState(prev => ({
    //             ...prev,
    //             user: updatedUserData
    //         }));
            
    //         return { success: true };
    //     } catch (error) {
    //         console.error('Ошибка обновления пользователя:', error);
    //         return { success: false, error };
    //     }
    // }, []);

    const refreshToken = useCallback(async (newToken) => {
        try {
            await DatabaseManager.set("keys", "auth_token", newToken);
            
            setAuthState(prev => ({
                ...prev,
                token: newToken
            }));
            
            return { success: true };
        } catch (error) {
            console.error('Ошибка обновления токена:', error);
            return { success: false, error };
        }
    }, []);

    // Проверка валидности токена на сервере
    const validateSession = useCallback(async () => {
        try {
            const token = await DatabaseManager.get("keys", "auth_token");
            
            if (!token || token === "-1") {
                await logout();
                return { valid: false };
            }
            
            // Здесь можно добавить запрос к серверу для проверки токена
            // const response = await AuthServiceInstance.validateToken(token);
            
            return { valid: true, token };
        } catch (error) {
            console.error('Ошибка проверки сессии:', error);
            return { valid: false, error };
        }
    }, [logout]);

    const value = useMemo(() => ({
        ...authState,
        login,
        logout,
        // updateUser,
        refreshToken,
        validateSession
    }), [authState, login, logout, refreshToken, validateSession]);

    return (
        <AuthContext.Provider value={value}>
            {children}
        </AuthContext.Provider>
    );
};