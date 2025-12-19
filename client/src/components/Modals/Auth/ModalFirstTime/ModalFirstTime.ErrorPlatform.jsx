import { Layout } from "../../../ui/layout/layout";
import { Button } from "../../../ui/button/button";
import { Text } from "../../../ui/text/text";

const ErrorPlatform = ({ navigateTo }) => {
    return (
        <Layout orientation="vertical" gap="30px">
            <Layout orientation="vertical" gap="5px">
                <Text variant="display">Зайдите через другую платформу</Text>
                <Text variant="header" dimmed={true}>Чтобы подключить Telegram к своему аккаунту, зайдите в свой аккаунт</Text>
            </Layout>

            <Button>ОК</Button>
        </Layout>
    )
}

export default ErrorPlatform;