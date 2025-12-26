import { Layout } from "../../ui/layout/layout";
import { Button } from "../../ui/button/button";
import { Text } from "../../ui/text/text";

const Platforms = ({ onPlatformAuth }) => {
    const handlePlatformSelect = async (platform) => {
        if (onPlatformAuth) {
            await onPlatformAuth(platform);
        }
    };

    return (
        <Layout orientation="vertical" gap="24px">
            <Text variant="header">Войти через</Text>
            
            <Layout orientation="vertical" gap="12px">
                <Button 
                    variant="glass" 
                    onClick={() => handlePlatformSelect('telegram')}
                >
                    <Text>Продолжить с Telegram</Text>
                </Button>
                
                <Button 
                    variant="glass" 
                    onClick={() => handlePlatformSelect('vk')}
                >
                    <Text>Продолжить с ВКонтакте</Text>
                </Button>
            </Layout>
        </Layout>
    );
};

export default Platforms;