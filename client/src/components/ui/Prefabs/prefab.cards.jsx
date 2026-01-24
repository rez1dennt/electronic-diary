import "./prefabs.scss"
import React, { useState } from "react";
import { Layout } from "../layout/layout"
import { ChevronDownIcon } from "../icons/icons"
import { Text } from "../text/text"
import { MetaText } from "../TextMeta/TextMeta";
import { Card } from "../CardViewer/card";


export const CardStandartPrefab = React.memo(({
    children,
    className,
    title,
    tip,
    ...props
}) => {

    return (
        <Card className={`prefab__card_standart ${className}`} {...props}>
            <Layout orientation="vertical" space_between={true}>
                <Text weight="medium" size="header-card" className="card__accent">{title}</Text>

                <Text className="card__tip" dimmed={true}>{tip}</Text>
            </Layout>
        </Card>
    )
})

export const CardStandartIconPrefab = React.memo(({
    children,
    className,
    title,
    icon,
    tip,
    ...props
}) => {

    return (
        <Card className={`prefab__card_standart ${className}`} {...props}>
            <Layout orientation="vertical" space_between={true}>
                <Layout gap="8px" className="card__accent">
                    {icon}
                    <Text weight="medium" size="header-card" >{title}</Text>
                </Layout>

                <Text className="card__tip" dimmed={true}>{tip}</Text>
            </Layout>
        </Card>
    )
})

export const CardStandartCapsulePrefab = React.memo(({
    children,
    className,
    title,
    tip,
    ...props
}) => {

    return (
        <Card className={`prefab__card_standart_capsule ${className}`} {...props}>
            <Layout orientation="horizontal" space_between={true}>
                <Text weight="medium" size="header-card" className="card__accent">{title}</Text>

                <Text className="card__tip" dimmed={true}>{tip}</Text>
            </Layout>
        </Card>
    )
})

export const CardTallPrefab = React.memo(({
    children,
    className,
    state,
    title,
    tip,
    ...props
}) => {

    return (
        <Card size="tall" className={`prefab__card_tall ${className}`} {...props}>
            <Layout orientation="vertical" space_between={true}>
                <Layout orientation="vertical" gap="10px">
                    {state && <Text className="card__tip" dimmed={true}>{state}</Text>}
                    <Text weight="medium" size="header-card" className="card__accent">{title}</Text>
                </Layout>


                <Text className="card__tip" dimmed={true}>{tip}</Text>
            </Layout>
        </Card>
    )
})

export const CardFlipPrefab = React.memo(({
    front,
    back,
    frontProps = {},
    backProps = {},
    className = "",
    size = "default",
    disabled = false,
    onFlip = () => { },
}) => {

    const [isFlipped, setIsFlipped] = useState(false);

    const handleFlip = () => {
        if (disabled) return;
        setIsFlipped(prev => !prev);
    };

    return (
        <div className={`prefab__card_flip prefab__card_flip__size__${size} ${isFlipped ? "cardFlip--flipped" : ""} ${className}`} onClick={handleFlip}>
            <div className="prefab__card_flip__inner">
                <Card className="prefab__card_flip__front" size={size} {...frontProps}>
                    {front}
                </Card>

                <Card className="prefab__card_flip__back" size={size} {...backProps}>
                    {back}
                </Card>
            </div>
        </div>

    )
})


export const CardFlipGradePrefab = React.memo(({
    grade,
    subject,
    tip,

    date,
    lessonType,
    attendance,
    averageScore,

    frontProps = {},
    backProps = {},
    className = "",
    size = "default",
    disabled = false,
    onFlip = () => { },
}) => {

    const [isFlipped, setIsFlipped] = useState(false);

    const handleFlip = () => {
        if (disabled) return;
        setIsFlipped(prev => !prev);
    };

    const gradeMap = useMemo(() => ({
        '5': { title: 'Отлично', color: 'green' },
        '4': { title: 'Хорошо', color: 'orange' },
        '3': { title: 'Тройка', color: 'yellow' },
        '2': { title: 'Плохо', color: 'red' },
        'н': { title: 'Не был', color: 'red' },
        '': { title: 'Нет оценки', color: 'default' },
        'з': { title: 'Зачёт', color: 'green' },
        'нз': { title: 'Незачёт', color: 'red' },
        'б': { title: 'Болеет', color: 'blue' },
        'у': { title: 'Отсутствует', color: 'purple' }
    }), []);

    const gradeInfo = gradeMap[grade] || { title: grade, color: 'default' };

    return (
        <div className={`prefab__card_flip prefab__card_flip__size__${size} ${isFlipped ? "cardFlip--flipped" : ""} ${className}`} onClick={handleFlip}>
            <div className="prefab__card_flip__inner">
                <Card className="prefab__card_flip__front" size={size} color={gradeInfo.color} {...frontProps}>
                    <Layout orientation="vertical" space_between={true}>
                        <Layout orientation="vertical" gap="10px">
                            {tip && <Text className="card__tip" dimmed={true}>{tip}</Text>}
                            <Text weight="medium" size="header-card" className="card__accent" >{gradeInfo.title}</Text>
                        </Layout>

                        <Text className="card__tip" dimmed={true}>{subject}</Text>
                    </Layout>
                </Card>

                <Card className="prefab__card_flip__back" size={size} {...backProps}>
                    <Layout orientation="vertical" space_between={true}>
                        <Layout orientation="vertical">
                            <Text weight="medium" size="header-card" className="card__accent">{date}</Text>
                            <Text className="card__tip" dimmed={true}>{lessonType}</Text>
                        </Layout>

                        <Layout orientation="vertical" gap="5px">
                            <Layout space_between={true}>
                                <Text className="card__tip" dimmed={true}>Посещ.</Text>
                                <Text className="card__accent">{attendance}%</Text>
                            </Layout>
                            
                            <Layout space_between={true}>
                                <Text className="card__tip" dimmed={true}>Балл.</Text>
                                <Text className="card__accent">{averageScore}</Text>
                            </Layout>
                        </Layout>
                    </Layout>
                </Card>
            </div>
        </div>

    )
})