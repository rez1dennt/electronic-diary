import { Layout } from "../../ui/layout/layout";
import { Button } from "../../ui/button/button";
import { Text } from "../../ui/text/text";
import { Input } from "../../ui/Input/Input";

const SetGroupPassword = ({ navigateTo, password, onPasswordChange }) => {
    return (
        <Layout orientation="vertical" gap="30px">
            <Layout orientation="vertical" gap="5px">
                <Input 
                    variant="display" 
                    placeholder="Придумайте пароль группы"
                    value={password}
                    onChange={(e) => onPasswordChange(e.target.value)}
                />
                <Text variant="header" dimmed={true}>Сообщайте его только своим одногруппникам</Text>
            </Layout>

            <Button onClick={() => {navigateTo('setGroupPassword')}} disabled={!password?.trim()}>
                Продолжить
            </Button>
        </Layout>
    )
}

export default SetGroupPassword;