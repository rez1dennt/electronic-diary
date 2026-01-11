import "./ContextMenu.scss";
import React, { useEffect, useRef, useState, useLayoutEffect, useCallback, useMemo } from "react";
import { Layout } from "../layout/layout.jsx";
import { Text } from "../text/text.jsx";
import { ChevronDownIcon } from "../icons/icons.jsx";
import ReactDOM from 'react-dom';

export const ContextMenu = React.memo(({
                                         items = [],
                                         onClose,
                                         isSubmenu = false,
                                         className = "",
                                         textOnly = false,
                                         x = 0,
                                         y = 0,
                                         parentRef,
                                         parentItemIndex
                                       }) => {
  const ref = useRef(null);
  const [submenu, setSubmenu] = useState(null);
  const [hoveredIndex, setHoveredIndex] = useState(null);
  const [position, setPosition] = useState({ x, y });
  const [isPositioned, setIsPositioned] = useState(false);
  
  // ПОЗИЦИОНИРОВАНИЕ ДЛЯ ОСНОВНОГО МЕНЮ
  useLayoutEffect(() => {
    if (isSubmenu || !ref.current) return;
    
    const calculatePosition = () => {
      if (!ref.current) return;
      
      const menuRect = ref.current.getBoundingClientRect();
      const viewportWidth = window.innerWidth;
      const viewportHeight = window.innerHeight;
      const safetyMargin = 8;
      
      let posX = x;
      let posY = y;
      
      // Если меню не помещается справа
      if (posX + menuRect.width > viewportWidth - safetyMargin) {
        posX = Math.max(safetyMargin, x - menuRect.width);
      }
      
      // Если меню не помещается снизу
      if (posY + menuRect.height > viewportHeight - safetyMargin) {
        posY = Math.max(safetyMargin, y - menuRect.height);
      }
      
      setPosition({ x: Math.max(safetyMargin, posX), y: Math.max(safetyMargin, posY) });
      setIsPositioned(true);
    };
    
    const timer = setTimeout(calculatePosition, 10);
    
    window.addEventListener('resize', calculatePosition);
    
    return () => {
      clearTimeout(timer);
      window.removeEventListener('resize', calculatePosition);
    };
  }, [x, y, isSubmenu]);
  
  // ПОЗИЦИОНИРОВАНИЕ ДЛЯ SUBMENU
  useLayoutEffect(() => {
    if (!isSubmenu || !ref.current || !parentRef?.current) return;
    
    const calculateSubmenuPosition = () => {
      if (!ref.current || !parentRef.current) return;
      
      const parentMenuRect = parentRef.current.getBoundingClientRect();
      const submenuRect = ref.current.getBoundingClientRect();
      const viewportWidth = window.innerWidth;
      const safetyMargin = 8;
      
      // По умолчанию показываем справа
      let posX = parentMenuRect.right;
      let posY = parentMenuRect.top;
      
      // Если не помещается справа, показываем слева
      if (posX + submenuRect.width > viewportWidth - safetyMargin) {
        posX = parentMenuRect.left - submenuRect.width;
      }
      
      // Гарантируем, что субменю не выходит за верхний/нижний край
      if (posY + submenuRect.height > window.innerHeight - safetyMargin) {
        posY = window.innerHeight - submenuRect.height - safetyMargin;
      }
      
      if (posY < safetyMargin) {
        posY = safetyMargin;
      }
      
      setPosition({ x: posX, y: posY });
      setIsPositioned(true);
    };
    
    const timer = setTimeout(calculateSubmenuPosition, 10);
    
    return () => clearTimeout(timer);
  }, [isSubmenu, parentRef]);
  
  // Закрытие при клике вне и Escape
  useEffect(() => {
    if (isSubmenu) return;
    
    const handleClickOutside = (e) => {
      if (ref.current && !ref.current.contains(e.target)) {
        onClose?.();
      }
    };
    
    const handleEscape = (e) => {
      if (e.key === 'Escape') {
        onClose?.();
      }
    };
    
    const timer = setTimeout(() => {
      document.addEventListener("click", handleClickOutside);
    }, 50);
    
    document.addEventListener("keydown", handleEscape);
    
    return () => {
      clearTimeout(timer);
      document.removeEventListener("click", handleClickOutside);
      document.removeEventListener("keydown", handleEscape);
    };
  }, [onClose, isSubmenu]);
  
  // ✅ ОПТИМИЗАЦИЯ: Мемоизируем функцию очистки hover классов
  const clearHoverClasses = useCallback(() => {
    if (ref.current) {
      ref.current.classList.remove(
        "hover-color-red",
        "hover-color-green",
        "hover-color-blue",
        "hover-color-yellow",
        "hover-color-orange",
        "hover-color-purple",
        "hover-color-black"
      );
    }
  }, []);
  
  // ✅ ОПТИМИЗАЦИЯ: Мемоизируем обработчики
  const handleItemMouseEnter = useCallback((index, item) => {
    setHoveredIndex(index);
    
    if (!textOnly) {
      clearHoverClasses();
      if (item.color) {
        ref.current?.classList.add(`hover-color-${item.color}`);
      }
    }
    
    // ✅ ОПТИМИЗАЦИЯ: Ленивая загрузка submenu только при hover
    if (item.children) {
      setSubmenu({
        items: item.children,
        parentIndex: index
      });
    } else {
      setSubmenu(null);
    }
  }, [textOnly, clearHoverClasses]);
  
  const handleItemMouseLeave = useCallback((item) => {
    if (!item.children) {
      setHoveredIndex(null);
    }
  }, []);
  
  const handleItemClick = useCallback((e, item) => {
    e.stopPropagation();
    if (item.disabled) return;
    if (item.onClick) item.onClick();
    if (!item.children) onClose?.();
  }, [onClose]);
  
  const handleClose = useCallback(() => {
    setSubmenu(null);
    if (!isSubmenu && onClose) {
      onClose();
    }
  }, [isSubmenu, onClose]);
  
  // ✅ ОПТИМИЗАЦИЯ: Мемоизируем рендеринг items
  const renderedItems = useMemo(() => {
    return items.map((item, i) => (
      <Layout
        key={i}
        className={`contextMenu__item ${item.color ? `color-${item.color}` : ""} ${
          item.disabled ? "disabled" : ""
        } ${hoveredIndex !== null && hoveredIndex !== i ? "faded" : ""}`}
        space_between={true}
        onMouseEnter={() => handleItemMouseEnter(i, item)}
        onMouseLeave={() => handleItemMouseLeave(item)}
        onClick={(e) => handleItemClick(e, item)}
      >
        <Layout className="contextMenu__item_label" gap="15px">
          {item.icon && <span className="contextMenu__item_icon">{item.icon}</span>}
          <Text variant="subtitle">{item.label}</Text>
        </Layout>
        
        {item.children && (
          <ChevronDownIcon size="small" className="contextMenu__arrow" />
        )}
      </Layout>
    ));
  }, [items, hoveredIndex, handleItemMouseEnter, handleItemMouseLeave, handleItemClick]);
  
  // Создаем содержимое меню
  const menuContent = (
    <Layout
      ref={ref}
      className={`contextMenu ${isSubmenu ? "contextMenu__submenu" : ""} ${textOnly ? "text-only" : ""} ${className}`}
      orientation="vertical"
      style={{
        position: "fixed",
        left: `${position.x}px`,
        top: `${position.y}px`,
        zIndex: 999999,
        opacity: isPositioned ? 1 : 0,
        visibility: isPositioned ? 'visible' : 'hidden',
        transition: 'opacity 0.1s ease',
        pointerEvents: isPositioned ? 'auto' : 'none'
      }}
      onMouseLeave={() => !isSubmenu && setHoveredIndex(null)}
    >
      {renderedItems}
      
      {/* SUBMENU РЕНДЕРИТСЯ ВНУТРИ, А НЕ ОТДЕЛЬНО */}
      {submenu && (
        <ContextMenu
          items={submenu.items}
          onClose={handleClose}
          isSubmenu={true}
          parentRef={ref}
          parentItemIndex={submenu.parentIndex}
          textOnly={textOnly}
        />
      )}
    </Layout>
  );
  
  // ТОЛЬКО КОРНЕВОЕ МЕНЮ ЧЕРЕЗ ПОРТАЛ
  if (!isSubmenu) {
    return ReactDOM.createPortal(menuContent, document.body);
  }
  
  // SUBMENU РЕНДЕРИМ КАК ОБЫЧНЫЙ REACT ЭЛЕМЕНТ
  return menuContent;
});

ContextMenu.displayName = 'ContextMenu';

export default ContextMenu;