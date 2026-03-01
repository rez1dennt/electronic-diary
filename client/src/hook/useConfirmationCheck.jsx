import { useEffect } from "react";
import { AttemptServiceInstance } from "../api/services/attemptService";
import { DatabaseManager } from "../components/Plugins/Storage/DatabaseManager";

export const useConfirmationCheck = (token, onConfirmed) => {
    useEffect(() => {
        if (!token) return;
        
        const interval = setInterval(async () => {
            const res = await AttemptServiceInstance.checkAttempt(token);
            

            if (res?.success) {
                await DatabaseManager.set("keys", "session_token", res?.token);
                console.log(res)
                clearInterval(interval);
                onConfirmed?.();
            }
        }, 2000); // проверка каждые 3 сек

        return () => clearInterval(interval);
    }, [token, onConfirmed]);
};
