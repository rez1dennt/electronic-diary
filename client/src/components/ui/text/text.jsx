import "./text.scss";
import UIComponent from "../UIComponent/UIComponent";
import React, { useMemo } from "react";

export const Text = React.memo(({
  children,
  color = "inherit",
  dimmed = false,
  underlineVariant,
  as = "p",
  weight = "regular",
  className,
  size = "default",
  isUppercase = false,
  link=null,
  ...props
}) => {

  // ✅ Простая и эффективная обработка переносов строк
  const renderContent = useMemo(() => {
    if (typeof children === "string") {
      // Заменяем литерал "\n" на настоящий перенос строки
      const normalizedText = children.replace(/\\n/g, '\n');

      // Разбиваем текст по переносам строк
      if (normalizedText.includes("\n")) {
        return normalizedText.split("\n").map((line, index, array) => (
          <React.Fragment key={index}>
            {line}
            {index < array.length - 1 && <br />}
          </React.Fragment>
        ));
      }
      return children;
    }
    return children;
  }, [children]);

  // ✅ Мемоизируем классы
  const textClasses = useMemo(() => [
    "text",
    `text__size__${size}`,
    `text__weight__${weight}`,
    underlineVariant && `text__underline__${underlineVariant}`,
    dimmed && "text__dimmed",
    isUppercase && "text__uppercase",
    link && "text__link",
    className
  ].filter(Boolean).join(" "), [size, weight, underlineVariant, dimmed, isUppercase, link, className]);

  return (
    <UIComponent
      as={as}
      className={textClasses}
      style={{ color }}
      onClick={() => link && window.open(link, '_blank')}
      {...props}
    >
      {renderContent}
    </UIComponent>
  );
});

Text.displayName = "Text";