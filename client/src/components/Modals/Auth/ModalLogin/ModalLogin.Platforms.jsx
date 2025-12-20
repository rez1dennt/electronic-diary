import { Layout } from "../../../ui/layout/layout";
import { Button } from "../../../ui/button/button";
import { Text } from "../../../ui/text/text";

const Platforms = ({ onPlatformAuth, navigateTo }) => {
    const handlePlatformSelect = async (platform) => {
        const platformData = {
            userId: `${platform}_user_${Date.now()}`,
            username: `user_${platform}`,
        };

        if (onPlatformAuth) await onPlatformAuth(platform, platformData);

        if (navigateTo) navigateTo(); // сразу переходим к коду
    };

    return (
        <Layout orientation="vertical" gap="20px">
            <Text variant="header">Выберите платформу для входа:</Text>
            <Button variant="glass" onClick={() => handlePlatformSelect('telegram')}>
                Telegram
            </Button>
            <Button variant="glass" onClick={() => handlePlatformSelect('vk')}>
                ВКонтакте
            </Button>
        </Layout>
    );
};

export default Platforms;
