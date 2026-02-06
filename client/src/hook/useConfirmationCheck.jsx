import { useEffect } from "react";
import { AuthServiceInstance } from "../api/services/authService";
import { AccountServiceInstance } from "../api/services/accountService";

export const useConfirmationCheck = (token, onConfirmedCreate, onConfirmed) => {
    useEffect(() => {
        if (!token) return;
        

        const interval = setInterval(async () => {
            const res = await AuthServiceInstance.checkConfirm(token);
            if (res?.confirmed) {
                clearInterval(interval);
                const res_acc = await AccountServiceInstance.getDataBySession();
                if (res_acc?.success) {
                    if (res_acc?.is_completed) {
                        onConfirmed?.();
                    }
                    else {
                        onConfirmedCreate?.()
                    }
                }
            } else {
                
            }
        }, 2000); // проверка каждые 3 сек

        return () => clearInterval(interval);
    }, [token, onConfirmed]);
};
