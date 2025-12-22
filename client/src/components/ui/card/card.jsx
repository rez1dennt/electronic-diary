// card.jsx - УПРОЩЕННАЯ ВЕРСИЯ
import { useTheme } from "../../../hook/useTheme";
import { useCardView } from "../cardView/cardView";
import { Layout } from "../layout/layout";
import { Text } from "../text/text";
import "./card.scss";
import UIComponent from "../UIComponent/UIComponent";

// Базовый компонент карточки
export const CardBase = ({
    title,
    textVariant = "title",
    children,
    theme,
    variant = "fill",
    colorScheme = "default",
    orientation,
    size = "compact",
    active = false,
	shake = false,
    className = "",
    toggle = false,
    disabled = false,
    onClick,
    id,
    ...props
}) => {
    const { globalTheme } = useTheme();
    const { orientation: parentOrientation } = useCardView();

    const currentTheme = theme || globalTheme;
    const finalOrientation = orientation || parentOrientation || "horizontal";
    
    // Карточка интерактивна если есть onClick или она toggle
    const isInteractive = !disabled && (onClick || toggle);

    // Формируем классы
    const cardClasses = [
        'card',
        `card__${variant}`,
        `card__${variant}__${colorScheme}`,
        `card__${finalOrientation}`,
        `card__${size}`,
        isInteractive && 'card__toggle',
        disabled && 'card__disabled',
        active && 'card__active',
	      shake && 'card__shake',
        className,
    ].filter(Boolean).join(' ');

    return (
        <UIComponent
            as={isInteractive ? "button" : "div"}
            className={cardClasses}
            onClick={isInteractive ? onClick : undefined}
            disabled={disabled}
            data-theme={currentTheme}
            data-card-id={id}
            {...props}
        >
            {typeof title === "string" ? (
                <Text variant={`${textVariant}`} className="card__title">
                    {title}
                </Text>
            ) : (
                title
            )}
            <div className="card__additionalBlock">
                {children}
            </div>
        </UIComponent>
    );
};

// Стандартная карточка с дополнительным контентом
export const CardStandart = ({
    title,
    additionalText,
    tip,
    element,
    className = "",
    dimmedTip = true,
    dimmedAdditionalText = false,
    ...props
}) => {
	
    return (
        <CardBase
            title={title}
            {...props}
            className={`cardStandart ${className}`}
        >
            <Layout space_between={true}>
                <Layout orientation="vertical" gap="5px">
                    {tip && (
                        <Text
                            variant="caption"
                            style={{ opacity: dimmedTip ? 0.5 : 1 }}
                        >
                            {tip}
                        </Text>
                    )}
                    {additionalText && (
                        typeof additionalText === 'string' ? (
                            <Text
                                variant="body"
                                style={{ opacity: dimmedAdditionalText ? 0.5 : 1 }}
                            >
                                {additionalText}
                            </Text>
                        ) : (
                            <div style={{ opacity: dimmedAdditionalText ? 0.5 : 1 }}>
                                {additionalText}
                            </div>
                        )
                    )}
                </Layout>
              <Text
	              variant="body"
	              style={{ opacity: dimmedAdditionalText ? 0.5 : 1 }}>  {element}</Text>
            </Layout>
        </CardBase>
    );
};

// Карточка для оценок
export const CardGrade = ({
    grade = '',
    subject,
    tip,
    ...props
}) => {
    const gradeMap = {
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
    };

    const gradeInfo = gradeMap[grade] || { title: grade, color: 'default' };

    return (
        <CardStandart
            title={gradeInfo.title}
            additionalText={subject}
            tip={tip}
            colorScheme={gradeInfo.color}
            {...props}
        />
    );
}
