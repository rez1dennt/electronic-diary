import { Text } from "../text/text"
import { Layout } from "../layout/layout"
import React, { useMemo } from "react";
import "./prefabs.scss"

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