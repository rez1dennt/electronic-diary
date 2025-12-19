import { Input } from "../../../ui/Input/Input.jsx";
import { Layout } from "../../../ui/layout/layout.jsx";
import { Button } from "../../../ui/button/button.jsx";
import { Text } from "../../../ui/text/text.jsx";

const Username = ({ navigateTo, name, onNameChange, isNameTaken }) => {
    const nameIsTaken = isNameTaken && typeof isNameTaken === 'function' 
        ? isNameTaken(name) 
        : false;

    return (
        <Layout orientation="vertical" gap="10px">
            
            <Layout orientation="vertical" gap="5px">

            {nameIsTaken && (
                <Text variant="subtitle" dimmed={true}>
                    Занято
                </Text>
            )}
            
            <Input
                variant="display"
                placeholder="никнейм"
                type="text"
                value={name}
                onChange={e => onNameChange(e.target.value)}
                style={{
                    color: nameIsTaken ? "var(--color-red)" : "inherit",
                }}
            />
            </Layout>
        
            <Text marginBottom  = "30px" color="var(--color-gray)" variant="title">
                Придумайте имя, по которому вас можно будет найти
            </Text>
            
            <Button onClick={() => navigateTo("password")} disabled={nameIsTaken}>
                Продолжить
            </Button>
        </Layout>
    );
};

export default Username;
