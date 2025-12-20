import { Layout } from "../../ui/layout/layout";
import { Button } from "../../ui/button/button";
import { Text } from "../../ui/text/text";

const WhoAreYou = ({ navigateTo }) => {
    return (
        <Layout orientation="vertical" gap="30px">
            <Layout orientation="vertical">
                <Text variant="display">Кто вы?</Text>
            </Layout>

            <Layout orientation="vertical" gap="10px">
                <Button variant="glass" onClick={() => {navigateTo('yourCollege')}}>Староста</Button>
                <Button variant="glass" onClick={() => {navigateTo('yourCollege')}}>Студент</Button>
            </Layout>
        </Layout>
    )
}

export default WhoAreYou;