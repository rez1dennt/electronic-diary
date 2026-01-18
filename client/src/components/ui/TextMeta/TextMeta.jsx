import { Text } from "../text/text"
import "./TextMeta.scss"


export const MetaText = React.memo(({
    children,
    className,
    ...props
}) => {

    return (
        <Text className={`metaText ${className}`}>
            {children}
        </Text>
    )
})