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
                console.log("TOKEN_CONFIRMED")
            } else {
                console.log(token)
                console.log("TOKEN_NONE")
            }
        }, 3000); // проверка каждые 3 сек

        return () => clearInterval(interval);
    }, [token, onConfirmed]);
};
