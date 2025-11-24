import { VirtualKeyboardView } from "../../ui/VirtualKeyboardView/VirtualKeyboardView"
import { Layout } from "../../ui/layout/layout"
import { Button } from "../../ui/button/button"

export const GradesKeyboard = ({
}) => {

    return (
        <VirtualKeyboardView>
            <Layout>
                <Button variant="keyboard">5</Button>
                <Button variant="keyboard">4</Button>
                <Button variant="keyboard">3</Button>
                <Button variant="keyboard">2</Button>
            </Layout>

            <Layout>
                <Button variant="keyboard">Зачет</Button>
                <Button variant="keyboard">Незачет</Button>
                <Button variant="keyboard" active={true}>Вся группы</Button>
            </Layout>

            <Layout>
                <Button variant="keyboard">По документу</Button>
                <Button variant="keyboard">Не был</Button>
            </Layout>
        </VirtualKeyboardView>
    )
}