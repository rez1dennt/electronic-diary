import { useState, useMemo, useCallback } from 'react';
import { CardGrade, CardStandart } from './card';
import { Layout } from "../layout/layout";
import { Text } from "../text/text";
import "./card.scss";
import UIComponent from '../UIComponent/UIComponent';
import { ArrowUpIcon } from '../icons/icons';
import React from 'react';

export const CardFlip = React.memo(({
                                      // Пропсы для передней стороны (CardGrade)
                                      grade = '',
                                      subject = "",
                                      size = "compact",
                                      
                                      // Пропсы для задней стороны
                                      date = "",
                                      lessonType = "", // "Лекция", "Семинар", "Лаб. работа"
                                      attendance = "",
                                      averageScore = "",
                                      
                                      // Настройки переворота
                                      isFlipped: controlledFlipped = null,
                                      onFlip = () => {},
                                      
                                      // Общие пропсы
                                      disabled = false,
                                      className = "",
                                      ...props
                                    }) => {
  const [internalFlipped, setInternalFlipped] = useState(false);
  
  // Управление состоянием переворота
  const isFlipped = controlledFlipped !== null ? controlledFlipped : internalFlipped;
  
  // ✅ ОПТИМИЗАЦИЯ: Мемоизируем обработчик
  const handleFlip = useCallback(() => {
    if (disabled) return;
    
    if (controlledFlipped === null) {
      setInternalFlipped(!isFlipped);
    }
    
    onFlip(!isFlipped);
  }, [disabled, controlledFlipped, isFlipped, onFlip]);
  
  // ✅ ОПТИМИЗАЦИЯ: Мемоизируем классы
  const cardClasses = useMemo(() => [
    'cardFlip',
    `cardFlip__${size}`,
    disabled && 'card__disabled',
    isFlipped && 'cardFlip--flipped',
    className,
  ].filter(Boolean).join(' '), [size, disabled, isFlipped, className]);
  
  // Пропсы для дочерних карточек (без интерактивности)
  const cardProps = useMemo(() => ({
    ...props,
    toggle: false,
    onClick: undefined,
    active: false
  }), [props]);
  
  // ✅ ОПТИМИЗАЦИЯ: Мемоизируем контент задней стороны
  const backContent = useMemo(() => (
    <Layout orientation="vertical" gap="4px">
      <Text variant="title">
        {date}
      </Text>
      <Text variant="body-large" dimmed={true}>
        {lessonType}
      </Text>
    </Layout>
  ), [date, lessonType]);
  
  // ✅ ОПТИМИЗАЦИЯ: Мемоизируем дополнительный текст задней стороны
  const additionalTextContent = useMemo(() => (
    <Layout space_between={true}>
      <Layout orientation="vertical" gap="8px">
        {attendance && (
          <Layout space_between={true}>
            <Text variant="body">
              Посещ.
            </Text>
            <Text variant="body" className='text__accent'>
              {attendance}%
            </Text>
          </Layout>
        )}
        {averageScore && (
          <Layout space_between={true}>
            <Text variant="body">
              Балл
            </Text>
            <Layout className='text_score'>
              <Text variant="body" className='text__accent'>
                {averageScore}
              </Text>
              <ArrowUpIcon />
            </Layout>
          </Layout>
        )}
      </Layout>
    </Layout>
  ), [attendance, averageScore]);
  
  return (
    <UIComponent
      as="button"
      className={cardClasses}
      onClick={handleFlip}
      disabled={disabled}
      type="button"
      aria-pressed={isFlipped}
      {...props}
    >
      <div className="cardFlip__inner">
        <CardGrade
          className="cardFlip-front"
          grade={grade}
          subject={subject}
          {...cardProps}
        />
        
        <CardStandart
          className="cardFlip-back"
          title={backContent}
          additionalText={additionalTextContent}
          colorScheme="default"
          {...cardProps}
        />
      </div>
    </UIComponent>
  );
});

CardFlip.displayName = 'CardFlip';