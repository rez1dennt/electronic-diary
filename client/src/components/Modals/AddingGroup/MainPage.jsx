import { Layout } from "../../ui/layout/layout";
import { Button } from "../../ui/button/button";
import { Text } from "../../ui/text/text";

const MainPage = ({ navigateTo }) => {
    return (
        <Layout orientation="vertical" gap="30px">
            <Layout orientation="vertical" gap="5px">
                <Text variant="display">Журналок</Text>
                <Text variant="header" dimmed={true}>С которым всё ОК!</Text>
            </Layout>

            <Button onClick={() => {navigateTo('whoAreYou')}}>Начать работу</Button>
        </Layout>
    )
}

export default MainPage;