import { Layout } from "../../ui/layout/layout";
import { Button } from "../../ui/button/button";
import { Text } from "../../ui/text/text";
import { Input } from "../../ui/Input/Input";

const YourGroup = ({ navigateTo, group, onGroupChange }) => {
    return (
        <Layout orientation="vertical" gap="30px">
            <Layout orientation="vertical" gap="5px">
                <Input 
                    variant="display" 
                    placeholder="В какой группе?"
                    value={group}
                    onChange={(e) => onGroupChange(e.target.value)}
                />
                <Text variant="header" dimmed={true}>Можно указать любое название</Text>
            </Layout>

            <Button onClick={() => {navigateTo('setGroupPassword')}} disabled={!group?.trim()}>
                Продолжить
            </Button>
        </Layout>
    )
}

export default YourGroup;