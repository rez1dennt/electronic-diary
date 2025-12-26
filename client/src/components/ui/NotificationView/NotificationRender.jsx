import React, { useState, useEffect, useCallback } from 'react';
import { useNotifications } from '../../../hook/useNotifications';
import { NotificationView } from './NotificationView';
import "./NotificationView.scss"

export const NotificationsRenderer = React.memo(() => {
  const { notifications, removeNotification } = useNotifications();
  const [localNotifications, setLocalNotifications] = useState([]);
  
  // Синхронизируем уведомления
  useEffect(() => {
    setLocalNotifications(prev => {
      // 1. Оставляем только существующие уведомления
      const filtered = prev.filter(local =>
        notifications.some(n => n.id === local.id)
      );
      
      // 2. Добавляем новые
      const newOnes = notifications
        .filter(n => !filtered.some(f => f.id === n.id))
        .map(n => ({ ...n, state: 'entering' }));
      
      return [...filtered, ...newOnes];
    });
    
    // 3. Перевод entering → visible
    const timers = notifications.map(notification =>
      setTimeout(() => {
        setLocalNotifications(prev =>
          prev.map(n =>
            n.id === notification.id && n.state === 'entering'
              ? { ...n, state: 'visible' }
              : n
          )
        );
      }, 50)
    );
    
    return () => timers.forEach(clearTimeout);
  }, [notifications]);
  
  // ✅ ОПТИМИЗАЦИЯ: Мемоизируем обработчик удаления
  const handleRemove = useCallback((id) => {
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
  }, [removeNotification]);
  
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
});

NotificationsRenderer.displayName = 'NotificationsRenderer';