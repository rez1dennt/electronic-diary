import { useTheme } from "../themeContext/themeContext";
import { Text } from "../text/text";
import UIComponent from "../UIComponent/UIComponent";
import "./button.scss";

/*
variant => 
    primary
    glass
    transparent
    border:
        borderPage
        borderBlur

borderRadiusVariant => 
    default
    capsule
*/


export const Button = ({
    children,
    icon,
    variant = "primary",
    theme,
    disabled = false,
    onClick,
    textColor,
    type = "button",
    variantText = "title",
    gap = "var(--gap-button-default)",
    active = false,
    isFloating__modal = false,
    isNavigation__modal = false,

    borderRadiusVariant = "default",
    
    className = "",
    ...props
}) => {
    const themeContext = useTheme();
    const contextTheme = themeContext?.theme;
    const currentTheme = theme || contextTheme || "light";

    return (
        <UIComponent
            as="button"               // ← вот здесь вместо обычного <button>
            type={type}
            disabled={disabled}
            onClick={onClick}
            className={`button button__${currentTheme}__${variant} button__border__${borderRadiusVariant} 
            ${active ? "button__active" : ""} ${isFloating__modal ? "button__floating" : ""} ${isNavigation__modal ? "button__navigation" : ""} ${className}`}
            style={{
                ...props.style,
            }}
            color = {textColor ? `var(--color-${textColor})` : ""}
            gap = {gap}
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
