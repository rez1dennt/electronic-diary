import { useTheme } from "../../../hook/useTheme";
import { Text } from "../text/text";
import UIComponent from "../UIComponent/UIComponent";
import "./button.scss";
import React, { useMemo, useCallback } from "react";

export const Button = React.memo(({
                                    children,
                                    icon,
                                    variant = "primary",
                                    theme,
                                    disabled = false,
                                    onClick,
                                    textColor,
                                    type = "button",
                                    variantText = "subtitle",
                                    gap = "var(--gap-button-default)",
                                    active = false,
                                    isFloating = false,
                                    isNavigation = false,
                                    borderRadius = "default",
                                    isWide = false,
                                    className = "",
                                    ...props
                                  }) => {
  const themeContext = useTheme();
  const contextTheme = themeContext?.theme;
  const currentTheme = theme || contextTheme || "light";
  
  // ✅ ОПТИМИЗАЦИЯ: Мемоизируем классы
  const buttonClasses = useMemo(() => [
    "button",
    `button--${variant}`,
    `button--radius-${borderRadius}`,
    active && "button--active",
    isFloating && "button--floating",
    isNavigation && "button--navigation",
    isWide && "button--wide",
    className
  ].filter(Boolean).join(" "), [variant, borderRadius, active, isFloating, isNavigation, isWide, className]);
  
  // ✅ ОПТИМИЗАЦИЯ: Мемоизируем обработчик клика
  const handleClick = useCallback((e) => {
    if (!disabled && onClick) {
      onClick(e);
    }
  }, [disabled, onClick]);
  
  return (
    <UIComponent
      as="button"
      type={type}
      disabled={disabled}
      onClick={handleClick}
      className={buttonClasses}
      style={props.style}
      color={textColor ? `var(--color-${textColor})` : ""}
      gap={gap}
      direction="row"
      align="center"
      justify="center"
      {...props}
    >
      {icon && <span className="button__icon">{icon}</span>}
      <Text as="span" className="button__text" variant={variantText}>
        {children}
      </Text>
    </UIComponent>
  );
});

Button.displayName = 'Button';