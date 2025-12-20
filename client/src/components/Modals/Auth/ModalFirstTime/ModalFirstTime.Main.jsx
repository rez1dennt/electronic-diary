import { Layout } from "../../../ui/layout/layout";
import { Button } from "../../../ui/button/button";
import { Text } from "../../../ui/text/text";

const Main = ({ navigateTo }) => {
    return (
        <Layout orientation="vertical" gap="30px">
            <Layout orientation="vertical" gap="5px">
                <Text variant="display">Вы в первый раз?</Text>
                <Text variant="header" dimmed={true}>Похоже мы не нашли ваш аккаунт, подскажите, хотите ли вы создать аккаунт?</Text>
            </Layout>

            <Layout orientation="vertical" gap="10px">
            <Button onClick={() => {navigateTo('username')}}>Да</Button>
            <Button variant="glass" onClick={() => {navigateTo('errorPlatform')}}>Нет</Button>
            </Layout>
        </Layout>
    )
}

export default Main;