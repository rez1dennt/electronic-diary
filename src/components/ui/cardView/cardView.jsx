// cardView.jsx
import React, { createContext, useContext, useCallback, useMemo } from "react";
import { Layout } from "../layout/layout";
import "./cardView.scss";

// Контекст для карточек
const CardViewContext = createContext({
    orientation: "horizontal",
    selectMode: null,
    toggleMode: false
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
    // Обработчик клика по карточке
    const handleCardClick = useCallback((cardId, originalOnClick) => {
        // Вызываем оригинальный обработчик если есть
        originalOnClick?.();

        // Если есть режим выбора
        if (select && onSelectChange) {
            const isSelected = Array.isArray(selected) 
                ? selected.includes(cardId) 
                : selected === cardId;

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
                // Если все же получился пустой массив (на всякий случай), оставляем текущий выбор
                newSelection = Array.isArray(selected) && selected.length > 0 ? selected : [cardId];
            }

            onSelectChange(newSelection);
        }
    }, [select, onSelectChange, selected, toggle]);

    // Клонируем children с добавлением свойств
    const clonedChildren = useMemo(() => {
        if (!children) return null;

        return React.Children.map(children, (child, index) => {
            if (!React.isValidElement(child)) return child;

            const cardId = child.props.id || `card-${index}`;
            
            // Определяем активное состояние
            let isActive = false;
            
            if (select) {
                // Режим выбора - проверяем массив selected
                isActive = Array.isArray(selected) 
                    ? selected.includes(cardId) 
                    : selected === cardId;
            } else {
                // Без режима выбора - используем пропс из карточки
                isActive = child.props.active || false;
            }

            // Собираем новые пропсы
            const newProps = {
                id: cardId,
                orientation: child.props.orientation || orientation,
                active: isActive,
                toggle: toggle // Всегда передаем toggle если включен
            };

            // Добавляем обработчик клика если есть режим выбора или у карточки есть свой onClick
            if (select || child.props.onClick) {
                newProps.onClick = (e) => {
                    // Сначала вызываем оригинальный обработчик карточки
                    child.props.onClick?.(e);
                    
                    // Затем вызываем обработчик из CardView (если есть режим выбора)
                    if (select) {
                        handleCardClick(cardId, () => {});
                    }
                };
            }

            return React.cloneElement(child, newProps);
        });
    }, [children, orientation, select, selected, toggle, handleCardClick]);

    // Контекстные значения
    const contextValue = useMemo(() => ({
        orientation,
        selectMode: select,
        toggleMode: toggle
    }), [orientation, select, toggle]);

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
    useMemo(() => {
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
                {clonedChildren}
            </Layout>
        </CardViewContext.Provider>
    );
};