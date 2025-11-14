import "./DropdownMenu.scss"
import React, { useRef, useState, useEffect } from "react";
import ContextMenu from "../ContextMenu/ContextMenu";
import { Layout } from "../layout/layout";
import { ChevronDownIcon } from "../icons/icons"
import { Text } from "../text/text";

const DropdownMenu = ({
    items = [],
    children,
    className,
    isSubmenu = false,
    onValueChange,
    initialValue,
    textVariant = "header",
    textDimmed = true,
    ...props
}) => {
    const [isMenuOpen, setIsMenuOpen] = useState(false);
    const [selectedValue, setSelectedValue] = useState(null);
    const triggerRef = useRef(null);

    // Устанавливаем начальное значение при монтировании
    useEffect(() => {
        if (initialValue && items && Array.isArray(items)) {
            const initialItem = items.find(item => item.value === initialValue);
            if (initialItem) {
                setSelectedValue({ value: initialItem.value, label: initialItem.label });
            }
        }
    }, [initialValue, items]);

    // Функция изменения значения
    const changeValue = (value, label) => {
        console.log("Выбрано:", value, label);
        setSelectedValue({ value, label });
        if (onValueChange) {
            onValueChange(value, label);
        }
        setIsMenuOpen(false);
    };

    // Автоматически добавляем onClick ко всем элементам с value
    const enhancedItems = React.useMemo(() => {
        if (!items || !Array.isArray(items)) {
            return [];
        }
        
        const processItems = (itemsArray) => {
            return itemsArray.map(item => {
                if (!item) return null;
                
                const processedItem = { ...item };
                
                // АВТОМАТИЧЕСКИ добавляем onClick если есть value
                if (item.value !== undefined) {
                    const originalOnClick = item.onClick;
                    processedItem.onClick = (e) => {
                        // Вызываем оригинальный onClick если есть
                        if (originalOnClick) {
                            originalOnClick(e);
                        }
                        // АВТОМАТИЧЕСКИ меняем значение
                        changeValue(item.value, item.label);
                    };
                }
                
                // Рекурсивно обрабатываем детей
                if (item.children) {
                    processedItem.children = processItems(item.children);
                }
                
                return processedItem;
            }).filter(Boolean);
        };
        
        return processItems(items);
    }, [items]);

    // Закрываем меню при клике в любое место кроме триггера - ИСПРАВЛЕНО!
    useEffect(() => {
        if (!isMenuOpen) return;

        const handleClickOutside = (e) => {
            if (triggerRef.current && !triggerRef.current.contains(e.target)) {
                setIsMenuOpen(false);
            }
        };

        // ЗАМЕНИТЬ mousedown на click
        document.addEventListener("click", handleClickOutside);
        return () => document.removeEventListener("click", handleClickOutside);
    }, [isMenuOpen]);

    return (
        <div className={`dropdownMenu ${isMenuOpen ? "active" : ""} ${className}`}>
            <Layout    
                ref={triggerRef}
                onClick={() => setIsMenuOpen(!isMenuOpen)}
                align="center"
                className="dropdownMenu__children layout__gap_standart"
            >
                {selectedValue ? (
                    <Text variant={textVariant} dimmed={textDimmed}>{selectedValue.label}</Text>
                ) : (
                    children
                )}
                <ChevronDownIcon className={`dropdownMenu__chevron`} size="small"></ChevronDownIcon>
            </Layout>

            {isMenuOpen && (
                <ContextMenu
                    items={enhancedItems}
                    isDropdown={true}
                    triggerRef={triggerRef}
                    className="dropdownMenu__contextMenu"
                    isSubmenu={isSubmenu}
                />
            )}
        </div>
    );
};

export default DropdownMenu;