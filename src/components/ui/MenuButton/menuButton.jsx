import "./menuButton.scss";

import { useState } from 'react';

export const MenuItem = ({
    title,
    icon,
    onClick,
    children, // другие MenuItem
    position = "right" // "right" | "left" _ где появляются дети
}) => {
    const [isOpen, setIsOpen] = useState(false);
    const hasChildren = Boolean(children);

    const handleClick = () => {
        if (hasChildren) {
            setIsOpen(!isOpen);
        } else {
            onClick?.();
        }
    };

    return (
        <div className="menu_item">
            {/* Главная кнопка */}
            <button
                className="menu_item__button"
                onClick={handleClick}
            >
                {icon && <span className="menu_item__icon">{icon}</span>}
                <span className="menu_item__title">{title}</span>
            </button>
        </div>
    );
};