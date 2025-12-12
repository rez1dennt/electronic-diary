import "./VirtualKeyboardView.scss"
import { Layout } from "../layout/layout"

export const VirtualKeyboardView = ({
    className,
    children,
    ...props
}) => {

    return (
        <Layout orientation="vertical" className={`virtual__keyboard ${className}`} {...props}>
            {children}
        </Layout>
    )
}