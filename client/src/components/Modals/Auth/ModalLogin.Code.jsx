import { Layout } from "../../ui/layout/layout";
import { Button } from "../../ui/button/button";
import { Text } from "../../ui/text/text";
import { useEffect } from "react";
import { useConfirmationCheck } from "../../../hook/useConfirmationCheck";
import { useModalData } from "../../../hook/useModalData";

const Code = ({ close, onBack }) => {
    const { getField } = useModalData();
    
    // Получаем данные ИЗ КОНТЕКСТА
    const token = getField('login_token');
    const code = getField('login_code');
    const platform = getField('platform');

    // Вызываем хук на верхнем уровне компонента
    useConfirmationCheck(token, () => {
        window.location.href = '/account';
        close();
    });

    const handleOpenTelegram = () => {
        if (token && platform === 'telegram') {
            const telegramUrl = `https://telegram.me/journalok_bot?start=${token}`;
            window.open(telegramUrl, "_blank");
        }
    };

    if (!code) {
        return (
            <Layout orientation="vertical" gap="20px">
                <Text variant="header">Ошибка</Text>
                <Text variant="body">Не удалось получить код подтверждения</Text>
                <Button onClick={onBack}>Назад</Button>
            </Layout>
        );
    }

    const getPlatformAction = () => {
        switch (platform) {
            case 'telegram':
                return "Открыть Telegram";
            case 'vk':
                return "Открыть ВКонтакте";
            default:
                return "Открыть приложение";
        }
    };

    return (
        <Layout orientation="vertical" gap="20px">
            
            <Layout orientation="vertical">
                <Text variant="body">Код подтверждения:</Text>
                <div>
                    <Text variant="header">
                        {code}
                    </Text>
                </div>
                {platform && (
                    <Text variant="small">
                        Используйте этот код в {platform === 'telegram' ? 'Telegram' : 'ВКонтакте'}
                    </Text>
                )}
            </Layout>
            
            <Layout orientation="vertical" gap="12px">
                {platform === 'telegram' && token && (
                    <Button 
                        onClick={handleOpenTelegram}
                        variant="primary"
                        style={{ width: '100%' }}
                    >
                        {getPlatformAction()}
                    </Button>
                )}
                
                <Button 
                    onClick={close}
                    variant="border"
                    style={{ width: '100%' }}
                >
                    Отмена
                </Button>
            </Layout>
        </Layout>
    );
};

export default Code;