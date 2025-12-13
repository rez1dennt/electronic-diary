import React, { createContext, useState, useCallback } from 'react';

// 1. Экспортируем контекст для использования в хуке
export const NotificationContext = createContext();

export const NotificationProvider = ({ children }) => {
    const [notifications, setNotifications] = useState([]);

    const removeNotification = useCallback((id) => {
        setNotifications(prev => prev.filter(notification => notification.id !== id));
    }, []);

    const sendNotification = useCallback((notification) => {
        const id = Math.random().toString(36).substr(2, 9);
        const newNotification = {
            ...notification,
            id,
            autoClose: notification.autoClose ?? true,
            duration: notification.duration ?? 2000,
        };
        
        setNotifications(prev => [...prev, newNotification]);

        if (newNotification.autoClose) {
            setTimeout(() => {
                removeNotification(id);
            }, newNotification.duration);
        }
    }, [removeNotification]); // ← добавил зависимость

    return (
        <NotificationContext.Provider
            value={{
                notifications,
                sendNotification,
                removeNotification,
            }}
        >
            {children}
        </NotificationContext.Provider>
    );
};