import React, { useMemo } from "react";
import UIComponent from "../UIComponent/UIComponent";
import "./ButtonView.scss";

export const Button = React.memo(({
    id,
    children,
    variant = "primary",
    size = "small",
    disabled = false,
    onClick,
    isActive = false,
    className = "",
    ...props
}) => {
    const isInteractive = !disabled;

    const handleClick = (e) => {
        if (disabled) return;
        // if (id && onCardClick) onCardClick(id);
        if (onClick) onClick(e);
    };

    const buttonClasses = useMemo(() => [
        "new-button",
        `new-button__${variant}`,
        // `new-card__${orientation}`,
        `new-button__size__${size}`,
        disabled && "new-button__disabled",
        isActive && "new-button__active",

        isInteractive && "new-button__interactive",
        className
    ].filter(Boolean).join(" "), [variant, size, disabled, isActive, isInteractive, className]);

    return (
        <UIComponent
            as="button"
            data-card-id={id}
            className={buttonClasses}
            onClick={handleClick}
            disabled={disabled}
            {...props}
        >
            {children}
        </UIComponent>
    );
});
