import { Text } from "../text/text"
import "./TextMeta.scss"
import React from "react";


export const MetaText = React.memo(({
    children,
    className = "",
    ...props
}) => {
    // Проверяем длину children
    const shouldAddSquareClass = children && children.toString().length == 1;
    
    // Формируем строку классов
    const classes = [
        "metaText",
        className,
        shouldAddSquareClass ? "square" : ""
    ]
    .filter(Boolean) // Убираем пустые строки
    .join(" ");

    return (
        <Text className={classes} {...props}>
            {children}
        </Text>
    )
})