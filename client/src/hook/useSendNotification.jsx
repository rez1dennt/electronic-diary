// hooks/useSendNotification.jsx
import { useNotifications } from './useNotifications';

export const useSendNotification = () => {
    const { sendNotification } = useNotifications();
    
    return sendNotification;
};