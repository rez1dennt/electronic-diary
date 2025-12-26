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
                                  as,
                                  className = "",
                                  ...props
                                }) => {
  // ✅ ОПТИМИЗАЦИЯ: Мемоизируем тег
  const Component = useMemo(() => {
    const tagMap = {
      caption: "span",
      body: "p",
      title: "h3",
      header: "h2",
      display: "h1"
    };
    return as || tagMap[variant];
  }, [as, variant]);
  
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
    underlineVariant && `text__underline__${underlineVariant}`,
    dimmed && 'text__dimmed',
    className
  ].filter(Boolean).join(' '), [variant, underlineVariant, dimmed, className]);
  
  return (
    <UIComponent
      as={Component}
      className={textClasses}
      style={{ color, opacity }}
      {...props}
    >
      {renderContent}
    </UIComponent>
  );
});

Text.displayName = 'Text';