import { Layout } from "../../ui/layout/layout";
import { Button } from "../../ui/button/button";
import { Text } from "../../ui/text/text";
import { ConnectableInput } from "../../ui/InputConnected/InputConnected";
import { SuggestionsContainer } from "../../ui/InputConnected/SuggestionsContainer";
import { InputSuggestionsProvider } from "../../ui/InputConnected/InputConnectedContext";

const YourCollege = ({ navigateTo, college, onCollegeChange }) => {
    return (
        <InputSuggestionsProvider>
            <Layout orientation="vertical" gap="30px">
                <Layout orientation="vertical" gap="5px">
                    <Layout orientation="vertical" gap="10px">
                        <ConnectableInput 
                            variant="display" 
                            id="yourCollege" 
                            placeholder="Где вы обучаетесь?"
                            suggestions={[
                                "УлГТУ КЭИ",
                                "УлГПУ",
                                "УлГУ",
                            ]}
                            value={college}
                            onChange={(e) => onCollegeChange(e.target.value)}
                        />
                        <SuggestionsContainer 
                            marginBottom="20px" 
                            activeId="yourCollege"
                        />
                    </Layout>
                    <Text variant="header" dimmed={true}>
                        Укажите наименование вашего заведения
                    </Text>
                </Layout>

                <Button onClick={() => {navigateTo('yourGroup')}} disabled={!college}>
                    Продолжить
                </Button>
            </Layout>
        </InputSuggestionsProvider>
    )
}

export default YourCollege;