import "./text.scss";
import UIComponent from "../UIComponent/UIComponent";
import React, { useMemo } from "react";

export const Text = React.memo(({
                                  children,
                                  variant = "body",
                                  color = "inherit",
                                  opacity = 1,
                                  dimmed = false,
                                  underlineVariant,
                                  as="p",
                                  weight="regular",
                                  className,
                                  size="default",

                                  isUppercase=false,
                                  ...props
                                }) => {
  
  // ✅ ОПТИМИЗАЦИЯ: Мемоизируем контент
  const renderContent = useMemo(() => {
    if (variant === 'display' || variant === 'header') {
      if (typeof children === 'string' && children.includes('\n')) {
        return children.split('\n').map((line, index) => (
          <div key={index} className="heading-line">
            {line}
          </div>
        ));
      }
    } else {
      if (typeof children === 'string' && children.includes('\n')) {
        return children.split('\n').map((line, index, array) => (
          <span key={index}>
                        {line}
            {index < array.length - 1 && <br />}
                    </span>
        ));
      }
    }
    return children;
  }, [children, variant]);
  
  // ✅ ОПТИМИЗАЦИЯ: Мемоизируем классы
  const textClasses = useMemo(() => [
    'text',
    `text__${variant}`,
    `text__size__${size}`,
    `text__weight__${weight}`,
    underlineVariant && `text__underline__${underlineVariant}`,
    dimmed && 'text__dimmed',
    isUppercase && 'text__uppercase',
    className
  ].filter(Boolean).join(' '), [variant, size, weight, underlineVariant, dimmed, isUppercase, className]);
  
  return (
    <UIComponent
      as={as}
      className={textClasses}
      style={{ color, opacity }}
      {...props}
    >
      {renderContent}
    </UIComponent>
  );
});

Text.displayName = 'Text';