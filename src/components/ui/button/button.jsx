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
    theme = 'light', // dark or light
    disabled = false,
    onClick,
    textColor,
    type = 'button',
    className = '',
    ...props
}) => {
    return (
        <button
            type={type}
            className={`button button__${theme}Theme__${variant} ${className}`}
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
