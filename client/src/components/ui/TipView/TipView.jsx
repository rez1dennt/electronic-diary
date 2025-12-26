import React, { useState, useRef, useEffect, useCallback } from "react";
import { useContextMenu } from "../../../hook/useContextMenu";
import "./TipView.scss"

const TipView = React.memo(({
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
  
  // ✅ ОПТИМИЗАЦИЯ: Мемоизируем функции
  const clearCloseTimeout = useCallback(() => {
    if (closeTimeoutRef.current) {
      clearTimeout(closeTimeoutRef.current);
      closeTimeoutRef.current = null;
    }
  }, []);
  
  const cleanupMenuHoverListeners = useCallback(() => {
    if (menuHoverListenersRef.current) {
      const { menuElement, handleMenuMouseEnter, handleMenuMouseLeave } = menuHoverListenersRef.current;
      menuElement.removeEventListener('mouseenter', handleMenuMouseEnter);
      menuElement.removeEventListener('mouseleave', handleMenuMouseLeave);
      menuHoverListenersRef.current = null;
    }
  }, []);
  
  const handleCloseMenu = useCallback(() => {
    clearCloseTimeout();
    cleanupMenuHoverListeners();
    closeContextMenu();
    menuElementRef.current = null;
  }, [clearCloseTimeout, cleanupMenuHoverListeners, closeContextMenu]);
  
  const setupMenuHoverListeners = useCallback((menuElement) => {
    if (!menuElement) return;
    
    const handleMenuMouseEnter = () => {
      clearCloseTimeout();
    };
    
    const handleMenuMouseLeave = () => {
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
  }, [clearCloseTimeout, handleCloseMenu]);
  
  const handleOpenMenu = useCallback(() => {
    if (disabled) return;
    
    if (ref.current) {
      const rect = ref.current.getBoundingClientRect();
      
      const enhancedMenuOptions = {
        ...menuOptions,
        className: `${menuOptions.className || ''} tip-context-menu`.trim()
      };
      
      openContextMenu(rect.left, rect.bottom + 5, menuItems, enhancedMenuOptions);
      
      setTimeout(() => {
        const menuElement = document.querySelector('.contextMenu.tip-context-menu');
        menuElementRef.current = menuElement;
        if (menuElement) {
          cleanupMenuHoverListeners();
          setupMenuHoverListeners(menuElement);
        }
      }, 50);
    }
  }, [disabled, menuOptions, menuItems, openContextMenu, cleanupMenuHoverListeners, setupMenuHoverListeners]);
  
  const handleMouseEnter = useCallback(() => {
    if (disabled) return;
    
    clearCloseTimeout();
    setIsHovered(true);
    
    if (trigger === "hover") {
      handleOpenMenu();
    }
  }, [disabled, trigger, clearCloseTimeout, handleOpenMenu]);
  
  const handleMouseLeave = useCallback(() => {
    setIsHovered(false);
    
    if (trigger === "hover") {
      clearCloseTimeout();
      closeTimeoutRef.current = setTimeout(() => {
        const isMouseOnMenu = menuElementRef.current?.matches(':hover');
        
        if (!isMouseOnMenu) {
          handleCloseMenu();
        }
      }, 150);
    }
  }, [trigger, clearCloseTimeout, handleCloseMenu]);
  
  const handleContextMenu = useCallback((e) => {
    if (disabled) return;
    
    e.preventDefault();
    e.stopPropagation();
    
    if (trigger === "click") {
      handleOpenMenu();
    }
  }, [disabled, trigger, handleOpenMenu]);
  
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
  }, [clearCloseTimeout, handleCloseMenu]);
  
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
});

TipView.displayName = 'TipView';

export default TipView;