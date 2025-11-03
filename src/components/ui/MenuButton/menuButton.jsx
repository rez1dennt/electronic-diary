import "./menuButton.scss";
import { Button } from "../button/button";
import React, { useState, Children, cloneElement } from 'react';

export const MenuContainer = ({
    children,
    level = 0,
    className = "",
    ...props
}) => {
    const childrenArray = Children.toArray(children);
    
    // Фильтруем только MenuItem элементы для правильного подсчета позиций
    const menuItemChildren = childrenArray.filter(child => child.type === MenuItem);
    
    const enhancedChildren = childrenArray.map((child, index) => {
        if (child.type !== MenuItem) return child;
        
        // Находим индекс этого MenuItem среди всех MenuItem
        const menuItemIndex = menuItemChildren.indexOf(child);
        
        let position = "single";
        if (menuItemChildren.length > 1) {
            if (menuItemIndex === 0) position = "first";
            else if (menuItemIndex === menuItemChildren.length - 1) position = "last";
            else position = "middle";
        }
        
        return cloneElement(child, {
            className: `${child.props.className || ''} menuItem--${position} menuItem--level-${level}`.trim(),
            level: level
        });
    });

    return (
        <div className={`menuContainer menuContainer--level-${level} ${className}`.trim()} {...props}>
            {enhancedChildren}
        </div>
    );
};

export const MenuItem = ({
    children,
    onClick,
    className = "",
    level = 0,
    ...props
}) => {
    const [isOpen, setIsOpen] = useState(false);
    
    const hasSubmenu = Children.toArray(children).some(
        child => child.type === MenuContainer
    );
    
    const [content, submenu] = Children.toArray(children).reduce(
        ([contentArr, submenuArr], child) => {
            if (child.type === MenuContainer) {
                return [contentArr, [...submenuArr, child]];
            }
            return [[...contentArr, child], submenuArr];
        },
        [[], []]
    );

    const handleClick = (e) => {
        e.stopPropagation();
        
        if (hasSubmenu) {
            setIsOpen(!isOpen);
        } else {
            onClick?.(e);
        }
    };

    return (
        <div className={`menuItem ${isOpen ? 'menuItem--open' : ''} ${className}`.trim()}>
            <Button
                className="menuItem__button"
                variant="border"
                onClick={handleClick}
                {...props}
            >
                {content}
            </Button>
            
            {isOpen && submenu}
        </div>
    );
};