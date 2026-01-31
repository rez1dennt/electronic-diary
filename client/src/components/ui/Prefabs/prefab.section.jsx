import { Text } from "../text/text"
import { Layout } from "../layout/layout"
import React from "react";
import { MetaText } from "../TextMeta/TextMeta";
import "./prefabs.scss"
import { SuggestionInputHeaderPrefab } from "./prefab.input";
import { useCallback } from "react";

export const SectionDefaultPrefab = React.memo(({
    children,
    className,
    header,
    description,
    ...props
}) => {

    return (
        <Layout orientation="vertical" className={`prefab__section_default ${className}`}>
            <Text size="header-section" weight="semibold" as="h2">
                {header}
            </Text>

            <Text className="text-dimmed-background" weight="medium">
                {description}
            </Text>
        </Layout>
    )
})

export const SectionCountPrefab = React.memo(({
    children,
    className,
    header,
    navigate="",
    count,
    ...props
}) => {

    return (
        <Layout orientation="horizontal" className={`prefab__section_count ${navigate != "" ? "navigated" : ""} ${className}`} onClick="">
            <Text size="header-section" weight="semibold" as="h2">
                {header}
            </Text>

            {count > 0 && <MetaText>{count}</MetaText>}
            
        </Layout>
    )
})


export const SectionInputCountPrefab = React.memo(({
    children,
    className,
    placeholder,
    count,
    onClick,
    ...props
}) => {

    const handleClick = useCallback(() => {
        if (onClick) {
            onClick(); // Вызываем переданную функцию
        }
    }, [onClick]);

    return (
        <Layout orientation="horizontal" className={`prefab__section_count ${className}`}>
            <SuggestionInputHeaderPrefab placeholder={placeholder} onClick={handleClick} {...props}/>

            {count > 0 && <MetaText>{count}</MetaText>}
            
        </Layout>
    )
})