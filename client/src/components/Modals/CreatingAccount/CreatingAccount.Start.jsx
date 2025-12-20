
import { Input } from "../../ui/Input/Input.jsx";
import { Layout } from "../../ui/layout/layout";
import { Button } from "../../ui/button/button";
import { Text } from "../../ui/text/text";

const Start = ({ navigateTo }) => {
    return (
        <Layout orientation="vertical" gap="30px">
            
            <Layout orientation="vertical" gap="10px">
                <Text variant="display">
                    {"Осталось\nчуть-чуть..."}
                </Text>
            
                <Text marginBottom  = "30px" color="var(--color-gray)" variant="title">
                    Пожалуйста, заполните важные данные для последующего использования
                </Text>
            </Layout>
            
            <Button onClick={() => navigateTo("username")}>
                Продолжить
            </Button>
        </Layout>
    );
};

export default Start;
