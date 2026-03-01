import { Text } from "../text/text"
import { Layout } from "../layout/layout"
import React, { forwardRef } from "react";
import { MetaText } from "../TextMeta/TextMeta";
import "./prefabs.scss"
import { SuggestionInputHeaderPrefab } from "./prefab.input";
import { useCallback } from "react";
import {BaseInput} from "../InputView/Base"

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
    onClick,
    ...props
}) => {

    return (
        <Layout
            as="section"
            orientation="horizontal"
            className={`prefab__section_count ${navigate !== "" ? "navigated" : ""} ${className}`}
            onClick={typeof onClick === "function" ? onClick : undefined}
        >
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
    onChange,
    onBlur,
    onKeyDown,
    ...props
}) => {

    const handleClick = useCallback(() => {
        if (onClick) {
            onClick(); // Вызываем переданную функцию
        }
    }, [onClick]);

    return (
        <Layout as="section" orientation="horizontal" className={`prefab__section_count ${className}`}>
            <SuggestionInputHeaderPrefab
                widthAuto={true}
                placeholder={placeholder}
                onClick={handleClick}
                onChange={onChange}   // прокидываем в AutoInput/BaseInput
                onBlur={onBlur}  
                onKeyDown={onKeyDown}     // прокидываем в AutoInput/BaseInput
                {...props}
            />


            {count > 0 && <MetaText>{count}</MetaText>}
            
        </Layout>
    )
})

export const SectionModalPrefab = React.memo(({
    className,
    tip,
    header,
    icon,
    description,
    children,
}) => {
    return (
        <Layout as="section" orientation="vertical" className={`prefab__section_modal ${className}`} gap="30px">
            <Layout orientation="vertical" gap="10px">
                <Layout orientation="vertical" gap="5px">
                    {tip}
                    <Layout gap="5px">
                    {icon}
                    {header}
                    </Layout>
                </Layout>

                {description}
            </Layout>

            {children}
        </Layout>
    )
})

export const SectionModalDefault_Prefab = React.memo(({
    tip,
    dimmedTip = false,
    title,
    description,
    children,
    ...props
}) => {
    return (
        <SectionModalPrefab 
            tip={tip &&<Text size="default" dimmed={dimmedTip}>{tip}</Text>}
            header={title && <Text weight="semibold" size="header-section" as="h2">{title}</Text>}
            description={description && <Text weight="medium" size="default" dimmed={true}>{description}</Text>}
            {...props}
        >{children}</SectionModalPrefab>
    )
})

export const SectionModalDefault_Input_Prefab = React.memo(
    forwardRef(({
        tip,
        colorTip,
        dimmedTip = false,
        placeholder,
        description,
        children,
        id,
        ...props
    }, inputRef) => {

        return (
            <SectionModalPrefab
                tip={tip && (
                    <Text color={colorTip} size="default" dimmed={dimmedTip}>
                        {tip}
                    </Text>
                )}
                header={
                    placeholder && (
                        <BaseInput
                            ref={inputRef}
                            id={id}
                            size="header-section"
                            weight="semibold"
                            placeholder={placeholder}
                            {...props}
                        />
                    )
                }
                description={
                    description && (
                        <Text weight="medium" size="default" dimmed>
                            {description}
                        </Text>
                    )
                }
                {...props}
            >
                {children}
            </SectionModalPrefab>
        );
    })
);