
// context/AuthContext.jsx
import { createContext, useState, useCallback, useMemo, useRef } from 'react';

export const AuthContext = createContext(null);

export const AuthProvider = ({ children }) => {
    const [authState, setAuthState] = useState(() => {
        // Инициализация из localStorage за один проход
        const token = localStorage.getItem('token');
        const userData = localStorage.getItem('user');
        return {
            user: userData ? JSON.parse(userData) : null,
            token,
            isAuthenticated: !!token,
            initialized: false
        };
    });

    const login = useCallback((userData, token) => {
        localStorage.setItem('token', token);
        localStorage.setItem('user', JSON.stringify(userData));
        setAuthState(prev => ({
            ...prev,
            user: userData,
            token,
            isAuthenticated: true
        }));
    }, []);

    const logout = useCallback(() => {
        localStorage.removeItem('token');
        localStorage.removeItem('user');
        setAuthState(prev => ({
            ...prev,
            user: null,
            token: null,
            isAuthenticated: false
        }));
    }, []);

    const value = useMemo(() => ({
        ...authState,
        login,
        logout
    }), [authState, login, logout]);

    return (
        <AuthContext.Provider value={value}>
            {children}
        </AuthContext.Provider>
    );
};