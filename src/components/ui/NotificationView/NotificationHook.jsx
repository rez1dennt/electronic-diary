// hooks/useSendNotification.js
import { useNotifications } from './NotificationProvider'; // ← ИЗ КОНТЕКСТА!

export const useSendNotification = () => {
    const { sendNotification } = useNotifications();
    
    return sendNotification;
};