import React, { useState } from 'react';
import UIComponent from "../UIComponent/UIComponent";
import "./Toggle.scss";

export const Toggle = ({
    checked = false,
    onChange,
    disabled = false,
    size = "medium",
    className = "",
    ...props
}) => {
    const [isChecked, setIsChecked] = useState(checked);

    const handleToggle = () => {
        if (disabled) return;
        const newValue = !isChecked;
        setIsChecked(newValue);
        onChange?.(newValue);
    };

    return (
        <UIComponent
            as="button"
            type="button"
            role="switch"
            aria-checked={isChecked}
            className={`Toggle ${isChecked ? 'Toggle__checked' : ''} ${disabled ? 'Toggle__disabled' : ''} Toggle__${size} ${className}`}
            onClick={handleToggle}
            disabled={disabled}
            display="flex"
            align="center"
            cursor={disabled ? "not-allowed" : "pointer"}
            {...props}
        >
            <UIComponent className="Toggle__track">
                <UIComponent className="Toggle__thumb" />
            </UIComponent>
        </UIComponent>
    );
};