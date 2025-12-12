import "./menuButton.scss";
import { Button } from "../button/button";
import React, { useState, Children, cloneElement } from 'react';

export const MenuContainer = ({
    children,
    className = "",
    isClosing = false,
    scroll = false,
    ...props
}) => {
    const childrenArray = Children.toArray(children);
    
    const enhancedChildren = childrenArray.map((child, index) => {
        if (child.type !== MenuItem) return child;
        
        let position = "single";
        if (childrenArray.length > 1) {
            if (index === 0) position = "first";
            else if (index === childrenArray.length - 1) position = "last";
            else position = "middle";
        }
        
        return cloneElement(child, {
            className: `${child.props.className || ''} menuItem--${position}`.trim(),
            position: position
        });
    });
    
    return (
        <div className={`menuContainer ${isClosing ? 'menuContainer--closing' : ''} ${className}`.trim()} data-scroll={scroll} {...props}>
            {enhancedChildren}
        </div>
    );
};

export const MenuItem = ({
    children,
    onClick,
    className = "",
    position = "single",
    isOpen = false,
    onToggle,
    ...props
}) => {
    const handleClick = (e) => {
        e.stopPropagation();
        
        if (onClick) {
            onClick(e);
        } else if (onToggle) {
            onToggle(!isOpen);
        }
    };
    
    return (
        <div className={`menuItem ${isOpen ? 'menuItem--open' : ''} ${className}`.trim()}>
            <Button
                className="menuItem__button"
                variant="border"
                isWide={true}
                onClick={handleClick}
                data-position={position}
                {...props}
            >
                {children}
            </Button>
        </div>
    );
};