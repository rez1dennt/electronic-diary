import { useTheme } from "../themeContext/themeContext";
import "./button.scss";

/*
variant => 
    primary
    glass
    transparent
*/

export const Button = ({
    children,
    icon, // здесь будет твоя иконка из icons.jsx
    variant = 'primary',
    theme, // dark or light
    disabled = false,
    onClick,
    textColor,
    type = 'button',
    className = '',
    ...props
}) => {
    const themeContext = useTheme();
    const contextTheme = themeContext?.theme; // ← исправь на theme
    
    const currentTheme = theme || contextTheme || 'light';

    return (
        <button
            type={type}
            className={`button button__${currentTheme}__${variant} ${className}`}
            disabled={disabled}
            onClick={onClick}
            style={{
                ...(textColor && !disabled && { color: textColor }), 
                ...props.style
            }}
            {...props}
        >
            {icon && <span className="button__icon">{icon}</span>}
            <span className="button__text">{children}</span>
        </button>
    );
};
