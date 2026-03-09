import { useEffect } from "react";
import { AttemptServiceInstance } from "../api/services/attemptService";

export const useConfirmationCheck = (token, onConfirmed) => {
    useEffect(() => {
        if (!token) return;

        let isActive = true;
        let isChecking = false;

        const interval = setInterval(async () => {
            if (isChecking || !isActive) return;
            isChecking = true;

            try {
                const res = await AttemptServiceInstance.checkAttempt(token);

                if (res?.success && isActive) {
                    clearInterval(interval);
                    await onConfirmed?.(res);
                }
            } finally {
                isChecking = false;
            }
        }, 2000); // проверка каждые 3 сек

        return () => {
            isActive = false;
            clearInterval(interval);
        };
    }, [token, onConfirmed]);
};
