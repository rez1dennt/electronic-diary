// cardView.jsx - ОПТИМИЗИРОВАННАЯ ВЕРСИЯ С CONTEXT
import React, { createContext, useContext, useCallback, useMemo } from "react";
import { Layout } from "../layout/layout";
import "./cardView.scss";

// ✅ ОПТИМИЗАЦИЯ: Используем Context вместо cloneElement
const CardViewContext = createContext({
  orientation: "horizontal",
  selectMode: null,
  toggleMode: false,
  selected: [],
  isCardActive: () => false,
  handleCardClick: () => {}
});

// Хук для использования контекста
export const useCardView = () => useContext(CardViewContext);

// Основной компонент CardView
export const CardView = ({
                           orientation = "horizontal",
                           select,
                           onSelectChange,
                           children,
                           toggle = false,
                           className = "",
                           selected = [],
                           ...props
                         }) => {
  // Проверка активности карточки
  const isCardActive = useCallback((cardId) => {
    if (!select) return false;
    return Array.isArray(selected)
      ? selected.includes(cardId)
      : selected === cardId;
  }, [select, selected]);
  
  // Обработчик клика по карточке
  const handleCardClick = useCallback((cardId, originalOnClick) => {
    // Вызываем оригинальный обработчик если есть
    originalOnClick?.();
    
    // Если есть режим выбора
    if (select && onSelectChange) {
      const isSelected = isCardActive(cardId);
      let newSelection;
      
      if (select === "multi") {
        // Множественный выбор
        const currentSelection = Array.isArray(selected) ? selected : [];
        newSelection = isSelected
          ? currentSelection.filter(id => id !== cardId)
          : [...currentSelection, cardId];
      } else {
        // Одиночный выбор
        const currentSelection = Array.isArray(selected) ? selected : [];
        
        if (toggle) {
          // В режиме toggle проверяем, чтобы всегда была выбрана хотя бы одна карточка
          if (currentSelection.length === 1 && currentSelection[0] === cardId) {
            // Если пытаемся снять единственную выбранную - ничего не меняем
            newSelection = currentSelection;
          } else {
            // Иначе выбираем новую карточку
            newSelection = [cardId];
          }
        } else {
          // Обычный выбор - можно снять
          newSelection = isSelected ? [] : [cardId];
        }
      }
      
      // Гарантируем, что при toggle массив не будет пустым
      if (toggle && select === "single" && (!newSelection || newSelection.length === 0)) {
        newSelection = Array.isArray(selected) && selected.length > 0 ? selected : [cardId];
      }
      
      onSelectChange(newSelection);
    }
  }, [select, onSelectChange, selected, toggle, isCardActive]);
  
  // Контекстные значения
  const contextValue = useMemo(() => ({
    orientation,
    selectMode: select,
    toggleMode: toggle,
    selected,
    isCardActive,
    handleCardClick
  }), [orientation, select, toggle, selected, isCardActive, handleCardClick]);
  
  const viewClasses = [
    'cardView',
    `cardView__${orientation}`,
    select && 'cardView__selectable',
    toggle && 'cardView__toggle',
    className
  ].filter(Boolean).join(' ');
  
  // Убедимся, что при toggle и пустом selected выбираем первую карточку
  const ensureSelection = useMemo(() => {
    if (toggle && select === "single" && (!selected || selected.length === 0) && children) {
      const firstChild = React.Children.toArray(children)[0];
      if (firstChild && React.isValidElement(firstChild)) {
        const firstCardId = firstChild.props.id || "card-0";
        return [firstCardId];
      }
    }
    return selected;
  }, [toggle, select, selected, children]);
  
  // Если нужно инициализировать выбор, вызываем onSelectChange
  React.useEffect(() => {
    if (toggle && select === "single" && ensureSelection.length > 0 &&
      (!selected || selected.length === 0) && onSelectChange) {
      onSelectChange(ensureSelection);
    }
  }, [toggle, select, ensureSelection, selected, onSelectChange]);
  
  return (
    <CardViewContext.Provider value={contextValue}>
      <Layout
        className={viewClasses}
        orientation={orientation}
        {...props}
      >
        {children}
      </Layout>
    </CardViewContext.Provider>
  );
};