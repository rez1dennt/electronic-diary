import { useEffect } from "react";
import { AuthServiceInstance } from "../api/services/authService";

export const useConfirmationCheck = (token, onConfirmed) => {
    useEffect(() => {
        if (!token) return;
        

        const interval = setInterval(async () => {
            const res = await AuthServiceInstance.checkConfirm(token);
            if (res?.confirmed) {
                clearInterval(interval);
                onConfirmed?.();
            } else {
            }
        }, 2000); // проверка каждые 3 сек

        return () => clearInterval(interval);
    }, [token, onConfirmed]);
};
