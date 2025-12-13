// components/NotificationsRenderer.jsx
import React, { useState, useEffect } from 'react';
import { useNotifications } from '../../../hook/useNotifications';
import { NotificationView } from './NotificationView';
import "./NotificationView.scss"

export const NotificationsRenderer = () => {
    const { notifications, removeNotification } = useNotifications();
    const [localNotifications, setLocalNotifications] = useState([]);

    // Синхронизируем уведомления
    useEffect(() => {
        // Удаляем уведомления, которых больше нет в основном состоянии
        setLocalNotifications(prev => 
            prev.filter(localNotif => 
                notifications.some(notif => notif.id === localNotif.id)
            )
        );

        // Добавляем новые уведомления
        notifications.forEach(notification => {
            if (!localNotifications.find(n => n.id === notification.id)) {
                setLocalNotifications(prev => [
                    ...prev,
                    { ...notification, state: 'entering' }
                ]);
                
                // Через небольшой промежуток делаем visible
                setTimeout(() => {
                    setLocalNotifications(current => 
                        current.map(n => 
                            n.id === notification.id 
                                ? { ...n, state: 'visible' }
                                : n
                        )
                    );
                }, 50);
            }
        });
    }, [notifications]);

    const handleRemove = (id) => {
        // Сначала устанавливаем состояние exiting
        setLocalNotifications(prev =>
            prev.map(notification =>
                notification.id === id
                    ? { ...notification, state: 'exiting' }
                    : notification
            )
        );

        // Затем удаляем после анимации
        setTimeout(() => {
            removeNotification(id);
        }, 480);
    };

    if (localNotifications.length === 0) return null;

    return (
        <div className="notification-render-view">
            {localNotifications.map((notification) => (
                <NotificationView
                    key={notification.id}
                    onClick={() => {
                        notification.onClick?.();
                        if (notification.state === 'visible') {
                            handleRemove(notification.id);
                        }
                    }}
                    isAI={notification.isAI}
                    className={notification.state}
                >
                    {notification.content}
                </NotificationView>
            ))}
        </div>
    );
};