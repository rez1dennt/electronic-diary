import "./ContextMenu.scss";
import React, { useEffect, useRef, useState } from "react";
import { Layout } from "../layout/layout.jsx";
import { Text } from "../text/text.jsx";
import { ChevronDownIcon } from "../icons/icons.jsx";

const ContextMenu = ({ 
    x, 
    y, 
    items = [], 
    onClose, 
    isSubmenu = false,
    className="",
    parentRef 
}) => {
    const ref = useRef(null);
    const [submenu, setSubmenu] = useState(null);
    const [hoveredIndex, setHoveredIndex] = useState(null);

    useEffect(() => {
        if (isSubmenu) return;

        const handleClickOutside = (e) => {
            if (ref.current && !ref.current.contains(e.target)) {
                onClose?.();
            }
        };
        document.addEventListener("click", handleClickOutside);
        return () => document.removeEventListener("click", handleClickOutside);
    }, [onClose, isSubmenu]);

    useEffect(() => {
        if (submenu && ref.current) {
            const menuRect = ref.current.getBoundingClientRect();
            const viewportWidth = window.innerWidth;
            const shouldPositionLeft = menuRect.right + 200 > viewportWidth;
            ref.current.dataset.submenuPosition = shouldPositionLeft ? "left" : "right";
        }
    }, [submenu]);

    const clearHoverClasses = () => {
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
    };

    const handleItemMouseEnter = (index, item) => {
        setHoveredIndex(index);

        // 💡 Меняем фон ТОЛЬКО текущего меню
        clearHoverClasses();
        if (item.color) {
            ref.current?.classList.add(`hover-color-${item.color}`);
        }

        if (item.children) {
            setSubmenu({
                parentIndex: index,
                items: item.children,
            });
        } else {
            setSubmenu(null);
        }
    };

    const handleItemMouseLeave = (item) => {
        if (!item.children) {
            setHoveredIndex(null);
            // Не очищаем классы при уходе с элемента, чтобы подменю оставалось видимым
        }
    };

    const handleItemClick = (e, item) => {
        e.stopPropagation();
        if (item.disabled) return;
        if (item.onClick) item.onClick(e);
        if (!item.children) onClose?.();
    };

    // Очищаем классы при закрытии меню
    useEffect(() => {
        return () => {
            clearHoverClasses();
        };
    }, []);

    return (
        <Layout
            ref={ref}
            className={`contextMenu ${isSubmenu ? "contextMenu__submenu" : ""} ${className}`}
            orientation="vertical"
            style={{
                position: isSubmenu ? "absolute" : "fixed",
                left: isSubmenu ? undefined : x,
                top: isSubmenu ? undefined : y,
            }}
        >
            {items.map((item, i) => (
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
                        <Text variant="title">{item.label}</Text>
                    </Layout>

                    {item.children && (
                        <ChevronDownIcon size="small" className="contextMenu__arrow" />
                    )}
                </Layout>
            ))}

            {submenu && (
                <ContextMenu
                    items={submenu.items}
                    onClose={onClose}
                    isSubmenu={true}
                    parentRef={ref}
                />
            )}
        </Layout>
    );
};

export default React.memo(ContextMenu);