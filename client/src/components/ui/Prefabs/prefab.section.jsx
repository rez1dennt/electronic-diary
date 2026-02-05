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
        <Layout as="section" orientation="vertical" className={`prefab__section_default ${className}`}>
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
        <Layout as="section"  orientation="horizontal" className={`prefab__section_count ${navigate != "" ? "navigated" : ""} ${className}`} onClick="">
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
        <Layout as="section" orientation="horizontal" className={`prefab__section_count ${className}`}>
            <SuggestionInputHeaderPrefab placeholder={placeholder} onClick={handleClick} {...props}/>

            {count > 0 && <MetaText>{count}</MetaText>}
            
        </Layout>
    )
})

export const SectionModalPrefab = React.memo(({
    className,
    tip,
    header,
    description,
    children,
}) => {
    return (
        <Layout as="section" orientation="vertical" className={`prefab__section_modal ${className}`} gap="30px">
            <Layout orientation="vertical" gap="10px">
                <Layout orientation="vertical" gap="5px">
                    {tip}
                    {header}
                </Layout>

                {description}
            </Layout>

            {children}
        </Layout>
    )
})

export const SectionModalDefault_Prefab = React.memo(({
    tip,
    title,
    description,
    children,
    ...props
}) => {
    return (
        <SectionModalPrefab 
            header={<Text weight="semibold" size="header-section" as="h2">{title}</Text>}
            description={<Text weight="medium" size="default" dimmed={true}>{description}</Text>}
            {...props}
        >{children}</SectionModalPrefab>
    )
})