// Card.jsx
import React, { useMemo } from "react";
import UIComponent from "../UIComponent/UIComponent";
import { useCardView } from "../../../context/CardViewContext";
import "./card.scss";

/*
    color => 
        transparent
        default
        {colors}
*/

export const Card = React.memo(({
    id,
    children,
    color = "default",
    size = "default",
    disabled = false,
    onClick,
    className = "",
    isActive = false,
    ...props
}) => {
    const context = useCardView();
    const {
        orientation,
        selected: selectedIds,
        shake,
        selectMode,
        onCardClick,
        isCardSelected
    } = context || {};

    const selected = id ? isCardSelected?.(id) : false;2
    const isInteractive = !disabled && (!!onClick || selectMode);

    const handleClick = (e) => {
        if (disabled) return;
        if (id && onCardClick) onCardClick(id);
        if (onClick) onClick(e);
    };

    const shapeClass = (() => {
        if (orientation === "vertical") { 
            if (size === "wide") return "wide"; 
            return "wide-vertical" 
        }
        else if (orientation === "horizontal") {
            if (size === "wide") return "wide";
            if (size === "tall") return "tall";
            return "default";
        }
    })();

    const cardClasses = useMemo(() => [
        "new-card",
        `new-card__${color}`,
        // `new-card__${orientation}`,
        `new-card__size__${shapeClass}`,
        selected && "new-card__selected",
        disabled && "new-card__disabled",
        isActive && "new-card__active",
        // shake && "card__shake",
        isInteractive && "new-card__interactive",
        className
    ].filter(Boolean).join(" "), [variant, color, orientation, size, selected, disabled,isActive, isInteractive, className]);

    return (
        <UIComponent
            as={isInteractive ? "button" : "div"}
            data-card-id={id}
            className={cardClasses}
            onClick={isInteractive ? handleClick : undefined}
            disabled={disabled}
            {...props}
        >
            {children}
        </UIComponent>
    );
});
