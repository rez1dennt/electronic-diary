import "./prefabs.scss"
import React, { useState, } from "react";
import { Layout } from "../layout/layout"
import { Text } from "../text/text"
import { MetaText } from "../TextMeta/TextMeta";
import { Card } from "../CardViewer/card";
import { GRADE_MAP } from "../../../config/gradeMap";


export const CardStandartPrefab = React.memo(({
    className,
    title,
    state,
    tip,
    ...props
}) => {

    return (
        <Card className={`prefab__card_standart ${className}`} {...props}>
            <Layout orientation="vertical" space_between={true}>
                <Layout orientation="vertical" gap="3px">
                    {state && <Text className="card__tip" dimmed={true} isUppercase={true}>{state}</Text>}
                    <Text weight="medium" size="header-card" className="card__accent">{title}</Text>
                </Layout>

                {tip && <Text className="card__tip" dimmed={true}>{tip}</Text>}
            </Layout>
        </Card>
    )
})

export const CardStandartIconPrefab = React.memo(({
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
    className,
    title,
    tip,
    ...props
}) => {

    return (
        <Card className={`prefab__card_standart prefab__card_standart_capsule ${className}`} {...props}>
            <Layout orientation="horizontal" space_between={true}>
                <Text weight="medium" size="header-card" className="card__accent">{title}</Text>

                <Text className="card__tip" dimmed={true}>{tip}</Text>
            </Layout>
        </Card>
    )
})

export const CardTallPrefab = React.memo(({
    className,
    state,
    title,
    tip,
    ...props
}) => {

    return (
        <Card size="tall" className={`prefab__card_tall ${className}`} {...props}>
            <Layout orientation="vertical" space_between={true}>
                <Layout orientation="vertical" gap="3px">
                    {state && <Text className="card__tip" dimmed={true} isUppercase={true}>{state}</Text>}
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
        setIsFlipped(prev => {
            const next = !prev;
            onFlip(next);
            return next;
        });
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
    // Получаем информацию об оценке
    const gradeInfo = GRADE_MAP[grade] || {title: grade, color: "default"};

    // Создаем контент для лицевой стороны
    const frontContent = (
        <Layout orientation="vertical" space_between={true}>
            <Layout orientation="vertical" gap="3px">
                {tip && <Text className="card__tip" dimmed={true} isUppercase={true}>{tip}</Text>}
                <Text weight="medium" size="header-card" className="card__accent">
                    {gradeInfo.title}
                </Text>
            </Layout>
            <Text className="card__tip" dimmed={true}>{subject}</Text>
        </Layout>
    );

    // Создаем контент для обратной стороны
    const backContent = (
        <Layout orientation="vertical" space_between={true}>
            <Layout orientation="vertical">
                <Text weight="medium" size="header-card" className="card__accent">
                    {date}
                </Text>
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
    );

    // Добавляем цвет к frontProps
    const enhancedFrontProps = {
        ...frontProps,
        color: gradeInfo.color
    };

    return (
        <CardFlipPrefab
            front={frontContent}
            back={backContent}
            frontProps={enhancedFrontProps}
            backProps={backProps}
            className={className}
            size={size}
            disabled={disabled}
            onFlip={onFlip}
        />
    );
},
// Кастомная функция сравнения props для React.memo
(prevProps, nextProps) => {
    // Сравниваем только примитивные props
    return prevProps.grade === nextProps.grade &&
        prevProps.subject === nextProps.subject &&
        prevProps.tip === nextProps.tip &&
        prevProps.date === nextProps.date &&
        prevProps.lessonType === nextProps.lessonType &&
        prevProps.attendance === nextProps.attendance &&
        prevProps.averageScore === nextProps.averageScore &&
        prevProps.size === nextProps.size &&
        prevProps.disabled === nextProps.disabled &&
        prevProps.className === nextProps.className;
});

export const CardMetaPrefab = React.memo(({
    className = "",
    title,
    tip,
    children,
    ...props
}) => {

    return (
        <Card className={`prefab__card_standart_meta ${className}`} {...props}>
            <Layout orientation="vertical" space_between={true}>
                <Layout orientation="vertical" gap="3px">
                    {tip && <Text className="card__tip" dimmed={true} isUppercase={true}>{tip}</Text>}
                    <Text weight="medium" size="header-card" className="card__accent">
                        {title}
                    </Text>
                </Layout>

                <Layout>
                    {children}
                </Layout>
            </Layout>
        </Card>
    );
});

export const CardLessonPrefab = React.memo(({
    className = "",
    title,
    tip,
    subgroup,
    place,

    titleIsChanged = false,
    tipIsChanged: _tipIsChanged = false,
    placeIsChanged = false,
    subgroupIsChanged: _subgroupIsChanged = false,

    ...props
}) => {
    void _tipIsChanged;
    void _subgroupIsChanged;

    return (
        <Card size="wide" className={`prefab__card_standart_meta ${className}`} {...props}>
            <Layout orientation="vertical" space_between={true}>
                <Layout orientation="vertical" gap="3px">
                    {tip && <Text className="card__tip" dimmed={true} isUppercase={true}>{tip}</Text>}
                    <Layout align="center" gap="10px">
                        {titleIsChanged && <div className="changes"/>}

                        <Text weight="medium" size="header-card" className="card__accent">
                            {title}
                        </Text>
                    </Layout>
                </Layout>

                <Layout space_between={true} align="center">
                    <Layout align="center" gap="10px">
                        {placeIsChanged && <div className="changes"/>}

                        <Text className="card__tip" dimmed={true}>{place}</Text>
                    </Layout>
                    <MetaText>{subgroup}</MetaText>
                </Layout>
            </Layout>
        </Card>
    );
});
