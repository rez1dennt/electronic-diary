import { useContext } from 'react';
import { NotificationContext } from '../context/NotificationContext';

export const useNotifications = () => {
    const context = useContext(NotificationContext);
    
    if (context === undefined) {
        throw new Error(
            'useNotifications must be used within a NotificationProvider. ' +
            'Wrap your app with <NotificationProvider> or check your component hierarchy.'
        );
    }
    
    return context;
};