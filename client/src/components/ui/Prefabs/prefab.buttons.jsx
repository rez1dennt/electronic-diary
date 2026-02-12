
import React from "react"
import { Button } from "../ButtonView/ButtonView"
import { Layout } from "../layout/layout"
import { Text } from "../text/text"
import "./prefabs.scss"

export const ButtonStandartPrefab = React.memo(({
    children,
    className="",
    icon,
    title,
    tip,
    dimmedTip=false,
    isCapsule=false,
    weight="regular",
    ...props
}) => {

    return (
        <Button className={`prefab__button_standart ${tip ? "hasTip" : ""} ${isCapsule ? "capsule" : ""} ${className}`} {...props}>
            <Layout orientation="vertical">
                <Layout orientation="horizontal" gap="12px" align="center">
                    {icon}
                    {title && <Text weight={weight} size="header-card">{title}</Text> }
                </Layout>

                {tip && <Text dimmed={dimmedTip}>{tip}</Text>}
            </Layout>
        </Button>
    )
})

export const ButtonNanoPrefab = React.memo(({
    children,
    className="",
    ...props
}) => {

    return (
        <Button className={`prefab__button_nano ${className}`} {...props}>
            <Layout>
                {children}
            </Layout>
        </Button>
    )
})

export const TimeTable__ButtonNanoPrefab = React.memo(({
    children,
    className="",
    day,
    date,
    isChanged = false,
    ...props
}) => {

    return (
        <ButtonNanoPrefab variant="inverted" {...props}>
            {isChanged && <div className="changes"></div>}
            <Text weight="medium">{day}</Text>
            <Text weight="medium" dimmed={true}>{date}</Text>
        </ButtonNanoPrefab>
    )
})

export const ButtonMicroPrefab = React.memo(({
    children,
    className="",
    ...props
}) => {

    return (
        <Button className={`prefab__button_micro ${className}`} {...props}>
            <Layout>
                {children}
            </Layout>
        </Button>
    )
})