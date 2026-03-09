// card.jsx - ОПТИМИЗИРОВАННАЯ ВЕРСИЯ
import { useTheme } from "../../../hook/useTheme";
import { useCardView } from "../../../context/CardViewContext.jsx";
import { Layout } from "../layout/layout";
import { Text } from "../text/text";
import "./card.scss";
import UIComponent from "../UIComponent/UIComponent";
import React, { useCallback, useMemo } from "react";

// ✅ ОПТИМИЗАЦИЯ: Базовый компонент карточки с useCardView
export const CardBase = React.memo(({
                                      title,
                                      textVariant = "title",
                                      children,
                                      theme,
                                      variant = "fill",
                                      colorScheme = "default",
                                      orientation,
                                      size = "compact",
                                      active: externalActive = false,
                                      shake = false,
                                      className = "",
                                      toggle = false,
                                      disabled = false,
                                      onClick,
                                      id,
                                      ...props
                                    }) => {
  const { globalTheme } = useTheme();
  const cardViewContext = useCardView();
  
  // ✅ Получаем данные из контекста если карточка внутри CardView
  const {
    orientation: contextOrientation,
    isCardActive,
    handleCardClick,
    selectMode
  } = cardViewContext || {};
  
  const currentTheme = theme || globalTheme;
  const finalOrientation = orientation || contextOrientation || "horizontal";
  
  // ✅ Определяем активность из контекста или из пропса
  const isActive = selectMode && id
    ? isCardActive?.(id)
    : externalActive;
  
  // Карточка интерактивна если есть onClick или она toggle или внутри CardView с select
  const isInteractive = !disabled && (onClick || toggle || selectMode);
  
  // ✅ ОПТИМИЗАЦИЯ: Мемоизируем обработчик клика
  const handleClick = useCallback((e) => {
    if (disabled) return;
    
    // Если есть обработчик из CardView
    if (handleCardClick && id) {
      handleCardClick(id, onClick);
    } else if (onClick) {
      onClick(e);
    }
  }, [disabled, handleCardClick, id, onClick]);
  
  // ✅ ОПТИМИЗАЦИЯ: Мемоизируем классы
  const cardClasses = useMemo(() => [
    'card',
    `card__${variant}`,
    `card__${variant}__${colorScheme}`,
    `card__${finalOrientation}`,
    `card__${size}`,
    isInteractive && 'card__toggle',
    disabled && 'card__disabled',
    isActive && 'card__active',
    shake && 'card__shake',
    className,
  ].filter(Boolean).join(' '), [variant, colorScheme, finalOrientation, size, isInteractive, disabled, isActive, shake, className]);
  
  return (
    <UIComponent
      as={isInteractive ? "button" : "div"}
      className={cardClasses}
      onClick={isInteractive ? handleClick : undefined}
      disabled={disabled}
      data-theme={currentTheme}
      data-card-id={id}
      {...props}
    >
      {typeof title === "string" ? (
        <Text variant={`${textVariant}`} className="card__title" weight="medium" size="header-card">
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
});

CardBase.displayName = 'CardBase';

// Стандартная карточка с дополнительным контентом
export const CardStandart = React.memo(({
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
          style={{ opacity: dimmedAdditionalText ? 0.5 : 1 }}>
          {element}
        </Text>
      </Layout>
    </CardBase>
  );
});

CardStandart.displayName = 'CardStandart';

// Карточка для оценок
export const CardGrade = React.memo(({
                                       grade = '',
                                       subject,
                                       tip,
                                       ...props
                                     }) => {
  // ✅ ОПТИМИЗАЦИЯ: Мемоизируем gradeMap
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
    <CardStandart
      title={gradeInfo.title}
      additionalText={subject}
      tip={tip}
      colorScheme={gradeInfo.color}
      {...props}
    />
  );
});

CardGrade.displayName = 'CardGrade';
