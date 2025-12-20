import { Layout } from "../../../ui/layout/layout";
import { Button } from "../../../ui/button/button";
import { Text } from "../../../ui/text/text";
import { useEffect, useState } from "react";
import { useConfirmationCheck } from "../../../../hook/useConfirmationCheck";
import { DatabaseManager } from "../../../Plugins/Storage/DatabaseManager";

const Code = () => {
    const [loginData, setLoginData] = useState({});
    const [token, setToken] = useState(null);
    
    // Вызываем хук на верхнем уровне компонента
    useConfirmationCheck(token, () => {
        window.location.href = '/account';
    });

    useEffect(() => {
        // Получаем данные асинхронно
        const fetchLoginData = async () => {
            const fetchedToken = await DatabaseManager.get("keys", "login_token");
            const code = await DatabaseManager.get("keys", "login_code");
            setLoginData({ token: fetchedToken, code });
            setToken(fetchedToken); // Устанавливаем токен для хука
        };
        
        fetchLoginData();
    }, []);

    const telegramUrl = `https://telegram.me/journalok_bot?start=${loginData.token}`;

    return (
        <Layout orientation="vertical" gap="20px">
            <Text variant="header">Ваш код: {loginData.code}</Text>
            <Button onClick={() => window.open(telegramUrl, "_blank")}>
                Перейти в Telegram
            </Button>
        </Layout>
    );
};

export default Code;