import { VirtualKeyboardView } from "../../ui/VirtualKeyboardView/VirtualKeyboardView"
import { Layout } from "../../ui/layout/layout"
import { Button } from "../../ui/button/button"

export const AdminKeyboard = ({
    className,
    children,
    ...props
}) => {

    return (
        <VirtualKeyboardView className={className} {...props}>
            <Layout className="no-content-view">
                <Button variant="keyboard">Администратор</Button>
                <Button variant="keyboard">Отсутствие</Button>
            </Layout>

            <Layout className="no-content-view">
                <Button variant="keyboard" color="var(--color-red)">Удалить</Button>
                <Button variant="keyboard">???</Button>
            </Layout>
        </VirtualKeyboardView>
    )
}