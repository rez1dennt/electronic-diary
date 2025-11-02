import "./PriorityView.scss";
import { Layout } from "../layout/layout";
import { Text } from "../text/text";

// code

export const PriorityBase = ({
    className="",
    title,
    tip,
    children,
    ...props
}) => {
    return (
        <Layout
        orientation="vertical"
        gap="30px"
        className = {`priorityView ${className}`}
        {...props}
        >
            <Layout orientation="vertical" gap="5px">
                <Text variant="header">
                    {tip}
                </Text>

                <Text variant="display">
                    {title}
                </Text>
            </Layout>

            {children}
        </Layout>
    )
}