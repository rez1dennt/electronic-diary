import "./DropdownMenu.scss"
import React, { useRef, useState, useEffect, useCallback, useMemo } from "react";
import ContextMenu from "../ContextMenu/ContextMenu";
import { Layout } from "../layout/layout";
import { ChevronDownIcon } from "../icons/icons"
import { Text } from "../text/text";

const DropdownMenu = React.memo(({
                                   items = [],
                                   children,
                                   className,
                                   isSubmenu = false,
                                   onValueChange,
                                   initialValue,
                                   textVariant = "title",
                                   textSize = "default",
                                   textWeight = "regular",
                                   textDimmed = true,
                                   ...props
                                 }) => {
  const [isMenuOpen, setIsMenuOpen] = useState(false);
  const [selectedValue, setSelectedValue] = useState(null);
  const [dropdownPosition, setDropdownPosition] = useState({ x: 0, y: 0 });
  const triggerRef = useRef(null);
  
  useEffect(() => {
    if (initialValue && items && Array.isArray(items)) {
      const initialItem = items.find(item => item.value === initialValue);
      if (initialItem) {
        setSelectedValue({ value: initialItem.value, label: initialItem.label });
      }
    }
  }, [initialValue, items]);
  
  // ✅ ОПТИМИЗАЦИЯ: Мемоизируем функцию расчета позиции
  const calculateDropdownPosition = useCallback(() => {
    if (!triggerRef.current) return { x: 0, y: 0 };
    
    const rect = triggerRef.current.getBoundingClientRect();
    const scrollX = window.pageXOffset || document.documentElement.scrollLeft;
    const scrollY = window.pageYOffset || document.documentElement.scrollTop;
    
    return {
      x: rect.left + scrollX,
      y: rect.bottom + scrollY
    };
  }, []);
  
  // ✅ ОПТИМИЗАЦИЯ: Мемоизируем changeValue
  const changeValue = useCallback((value, label) => {
    setSelectedValue({ value, label });
    if (onValueChange) {
      onValueChange(value, label);
    }
    setIsMenuOpen(false);
  }, [onValueChange]);
  
  // ✅ ОПТИМИЗАЦИЯ: Мемоизируем enhancedItems
  const enhancedItems = useMemo(() => {
    if (!items || !Array.isArray(items)) {
      return [];
    }
    
    const processItems = (itemsArray) => {
      return itemsArray.map(item => {
        if (!item) return null;
        
        const processedItem = { ...item };
        
        if (item.value !== undefined) {
          const originalOnClick = item.onClick;
          processedItem.onClick = (e) => {
            if (originalOnClick) {
              originalOnClick(e);
            }
            changeValue(item.value, item.label);
          };
        }
        
        if (item.children) {
          processedItem.children = processItems(item.children);
        }
        
        return processedItem;
      }).filter(Boolean);
    };
    
    return processItems(items);
  }, [items, changeValue]);
  
  // ✅ ОПТИМИЗАЦИЯ: Мемоизируем обработчик переключения меню
  const handleToggleMenu = useCallback((e) => {
    e.stopPropagation();
    if (!isMenuOpen) {
      const pos = calculateDropdownPosition();
      setDropdownPosition(pos);
    }
    setIsMenuOpen(!isMenuOpen);
  }, [isMenuOpen, calculateDropdownPosition]);
  
  // Обновляем позицию при ресайзе/скролле когда меню открыто
  useEffect(() => {
    if (!isMenuOpen) return;
    
    const updatePosition = () => {
      const pos = calculateDropdownPosition();
      setDropdownPosition(pos);
    };
    
    window.addEventListener('resize', updatePosition);
    window.addEventListener('scroll', updatePosition, { passive: true });
    
    return () => {
      window.removeEventListener('resize', updatePosition);
      window.removeEventListener('scroll', updatePosition);
    };
  }, [isMenuOpen, calculateDropdownPosition]);
  
  // Закрываем меню при клике в любое место кроме триггера
  useEffect(() => {
    if (!isMenuOpen) return;
    
    const handleClickOutside = (e) => {
      if (triggerRef.current && !triggerRef.current.contains(e.target)) {
        setIsMenuOpen(false);
      }
    };
    
    document.addEventListener("click", handleClickOutside);
    return () => document.removeEventListener("click", handleClickOutside);
  }, [isMenuOpen]);
  
  return (
    <div className={`dropdownMenu ${isMenuOpen ? "active" : ""} ${className}`}>
      <Layout
        ref={triggerRef}
        onClick={handleToggleMenu}
        align="center"
        className="dropdownMenu__children layout__gap_standart"
      >
        {selectedValue ? (
          <Text size={textSize} weight={textWeight} dimmed={textDimmed}>{selectedValue.label}</Text>
        ) : (
            <Text size={textSize} weight={textWeight} dimmed={textDimmed}>{children}</Text>
        )}
        <ChevronDownIcon className="dropdownMenu__chevron" size="small" />
      </Layout>
      
      {isMenuOpen && (
        <ContextMenu
          items={enhancedItems}
          x={dropdownPosition.x}
          y={dropdownPosition.y}
          className="dropdownMenu__contextMenu"
          onClose={() => setIsMenuOpen(false)}
        />
      )}
    </div>
  );
});

DropdownMenu.displayName = 'DropdownMenu';

export default DropdownMenu;