import { useTheme } from "../themeContext/themeContext";
import { Text } from "../text/text";
import UIComponent from "../UIComponent/UIComponent";
import "./button.scss";

export const Button = ({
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

    const buttonClasses = [
        "button",
        `button--${variant}`,
        `button--radius-${borderRadius}`,
        active && "button--active",
        isFloating && "button--floating",
        isNavigation && "button--navigation",
        isWide && "button--wide",
        className
    ].filter(Boolean).join(" ");

    return (
        <UIComponent
            as="button"
            type={type}
            disabled={disabled}
            onClick={onClick}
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
};