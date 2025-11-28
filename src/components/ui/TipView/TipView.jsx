import React, { useState, useRef, useEffect } from "react";
import { useContextMenu } from "../ContextMenu/ContextMenuProvider";
import "./TipView.scss"

const TipView = ({
    children,
    menuItems = [],
    menuOptions = {},
    className = "",
    trigger = "hover",
    disabled = false
}) => {
    const { openContextMenu, closeContextMenu } = useContextMenu();
    const [isHovered, setIsHovered] = useState(false);
    const ref = useRef(null);
    const closeTimeoutRef = useRef(null);
    const menuElementRef = useRef(null);
    const menuHoverListenersRef = useRef(null);

    const clearCloseTimeout = () => {
        if (closeTimeoutRef.current) {
            clearTimeout(closeTimeoutRef.current);
            closeTimeoutRef.current = null;
        }
    };

    const setupMenuHoverListeners = (menuElement) => {
        if (!menuElement) return;

        const handleMenuMouseEnter = () => {
            clearCloseTimeout();
        };

        const handleMenuMouseLeave = () => {
            // При уходе с tip-меню сразу закрываем его
            clearCloseTimeout();
            closeTimeoutRef.current = setTimeout(() => {
                handleCloseMenu();
            }, 100);
        };

        menuElement.addEventListener('mouseenter', handleMenuMouseEnter);
        menuElement.addEventListener('mouseleave', handleMenuMouseLeave);

        menuHoverListenersRef.current = {
            menuElement,
            handleMenuMouseEnter,
            handleMenuMouseLeave
        };
    };

    const cleanupMenuHoverListeners = () => {
        if (menuHoverListenersRef.current) {
            const { menuElement, handleMenuMouseEnter, handleMenuMouseLeave } = menuHoverListenersRef.current;
            menuElement.removeEventListener('mouseenter', handleMenuMouseEnter);
            menuElement.removeEventListener('mouseleave', handleMenuMouseLeave);
            menuHoverListenersRef.current = null;
        }
    };

    const handleOpenMenu = () => {
        if (disabled) return;

        if (ref.current) {
            const rect = ref.current.getBoundingClientRect();
            
            const enhancedMenuOptions = {
                ...menuOptions,
                className: `${menuOptions.className || ''} tip-context-menu`.trim()
            };
            
            openContextMenu(rect.left, rect.bottom + 5, menuItems, enhancedMenuOptions);
            
            // Сохраняем ссылку на меню и добавляем обработчики
            setTimeout(() => {
                const menuElement = document.querySelector('.contextMenu.tip-context-menu');
                menuElementRef.current = menuElement;
                if (menuElement) {
                    cleanupMenuHoverListeners(); // Очищаем старые обработчики
                    setupMenuHoverListeners(menuElement);
                }
            }, 50);
        }
    };

    const handleCloseMenu = () => {
        clearCloseTimeout();
        cleanupMenuHoverListeners();
        closeContextMenu();
        menuElementRef.current = null;
    };

    const handleMouseEnter = () => {
        if (disabled) return;

        clearCloseTimeout();
        setIsHovered(true);

        if (trigger === "hover") {
            handleOpenMenu();
        }
    };

    const handleMouseLeave = () => {
        setIsHovered(false);
        
        if (trigger === "hover") {
            // Ждем 150ms после ухода мыши с элемента
            clearCloseTimeout();
            closeTimeoutRef.current = setTimeout(() => {
                // Проверяем, находится ли мышь на меню
                const isMouseOnMenu = menuElementRef.current?.matches(':hover');
                
                // Закрываем только если мышь НЕ на меню
                if (!isMouseOnMenu) {
                    handleCloseMenu();
                }
            }, 150);
        }
    };

    const handleContextMenu = (e) => {
        if (disabled) return;

        e.preventDefault();
        e.stopPropagation();

        if (trigger === "click") {
            handleOpenMenu();
        }
    };

    // Автоматическое закрытие при скролле или ресайзе
    useEffect(() => {
        const handleScrollOrResize = () => {
            handleCloseMenu();
        };

        window.addEventListener('scroll', handleScrollOrResize, true);
        window.addEventListener('resize', handleScrollOrResize);

        return () => {
            window.removeEventListener('scroll', handleScrollOrResize, true);
            window.removeEventListener('resize', handleScrollOrResize);
            clearCloseTimeout();
            handleCloseMenu();
        };
    }, []);

    return (
        <div
            ref={ref}
            className={`tip-view ${isHovered ? "tip-view--hovered" : ""} ${className}`}
            onContextMenu={handleContextMenu}
            onMouseEnter={handleMouseEnter}
            onMouseLeave={handleMouseLeave}
        >
            {children}
        </div>
    );
};

export default TipView;