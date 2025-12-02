import "./ContextMenu.scss";
import React, { useEffect, useRef, useState, useLayoutEffect } from "react";
import { Layout } from "../layout/layout.jsx";
import { Text } from "../text/text.jsx";
import { ChevronDownIcon } from "../icons/icons.jsx";

export const ContextMenu = ({
	                     x,
	                     y,
	                     items = [],
	                     onClose,
	                     isSubmenu = false,
	                     className = "",
	                     parentRef,
	                     textOnly = false
                     }) => {
	const ref = useRef(null);
	const [submenu, setSubmenu] = useState(null);
	const [hoveredIndex, setHoveredIndex] = useState(null);
	const [adjustedPosition, setAdjustedPosition] = useState({ x, y });
	
	// Используем useLayoutEffect для синхронного расчета позиции ДО рендера
	useLayoutEffect(() => {
		if (!ref.current) return;
		
		// Получаем значение CSS переменной для отступов
		const getSidePadding = () => {
			// Пытаемся получить значение CSS переменной
			const sidePaddingValue = getComputedStyle(document.documentElement)
				.getPropertyValue('--padding-content-side')
				.trim();
			
			// Если переменная есть, парсим ее, иначе используем fallback
			if (sidePaddingValue) {
				return parseInt(sidePaddingValue, 10) || 16; // fallback 16px
			}
			return 16; // default fallback
		};
		
		// Быстро рассчитываем правильную позицию
		const calculateAdjustedPosition = () => {
			// Предполагаемые размеры меню (можно уточнить после рендера)
			const estimatedWidth = 200;
			const estimatedHeight = items.length * 40 + 16; // примерная высота
			
			const viewportWidth = window.innerWidth;
			const viewportHeight = window.innerHeight;
			const safetyMargin = 8;
			const sidePadding = getSidePadding(); // Получаем отступы по бокам
			
			let adjustedX = x;
			let adjustedY = y;
			
			// Горизонтальная корректировка с учетом отступов
			if (x + estimatedWidth > viewportWidth - sidePadding) {
				adjustedX = Math.max(sidePadding, x - estimatedWidth - 10);
			}
			
			if (adjustedX < sidePadding) {
				adjustedX = sidePadding;
			}
			
			// Вертикальная корректировка
			if (y + estimatedHeight > viewportHeight - safetyMargin) {
				adjustedY = Math.max(safetyMargin, y - estimatedHeight - 10);
			}
			
			if (adjustedY < safetyMargin) {
				adjustedY = safetyMargin;
			}
			
			return { x: adjustedX, y: adjustedY };
		};
		
		const newPosition = calculateAdjustedPosition();
		setAdjustedPosition(newPosition);
		
	}, [x, y, items.length]);
	
	// Точная корректировка после рендера
	useEffect(() => {
		if (!ref.current || isSubmenu) return;
		
		const adjustPositionPrecisely = () => {
			// Получаем значение CSS переменной для отступов
			const getSidePadding = () => {
				const sidePaddingValue = getComputedStyle(document.documentElement)
					.getPropertyValue('--padding-content-side')
					.trim();
				return parseInt(sidePaddingValue, 10) || 16;
			};
			
			const menuRect = ref.current.getBoundingClientRect();
			const viewportWidth = window.innerWidth;
			const viewportHeight = window.innerHeight;
			const safetyMargin = 8;
			const sidePadding = getSidePadding(); // Отступы по бокам
			
			let needsAdjustment = false;
			let newX = adjustedPosition.x;
			let newY = adjustedPosition.y;
			
			// Проверяем правую границу с учетом отступов
			if (menuRect.right > viewportWidth - sidePadding) {
				newX = viewportWidth - menuRect.width - sidePadding;
				needsAdjustment = true;
			}
			
			// Проверяем левую границу с учетом отступов
			if (menuRect.left < sidePadding) {
				newX = sidePadding;
				needsAdjustment = true;
			}
			
			// Проверяем нижнюю границу
			if (menuRect.bottom > viewportHeight - safetyMargin) {
				newY = viewportHeight - menuRect.height - safetyMargin;
				needsAdjustment = true;
			}
			
			// Проверяем верхнюю границу
			if (menuRect.top < safetyMargin) {
				newY = safetyMargin;
				needsAdjustment = true;
			}
			
			if (needsAdjustment) {
				setAdjustedPosition({ x: newX, y: newY });
			}
		};
		
		// Быстрая корректировка без анимации
		adjustPositionPrecisely();
		
	}, [adjustedPosition.x, adjustedPosition.y, isSubmenu]);
	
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
			const getSidePadding = () => {
				const sidePaddingValue = getComputedStyle(document.documentElement)
					.getPropertyValue('--padding-content-side')
					.trim();
				return parseInt(sidePaddingValue, 10) || 16;
			};
			
			const menuRect = ref.current.getBoundingClientRect();
			const viewportWidth = window.innerWidth;
			const sidePadding = getSidePadding();
			
			// Для субменю тоже учитываем отступы
			const shouldPositionLeft = menuRect.right + 200 > viewportWidth - sidePadding;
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
		
		if (!textOnly) {
			clearHoverClasses();
			if (item.color) {
				ref.current?.classList.add(`hover-color-${item.color}`);
			}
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
		}
	};
	
	const handleItemClick = (e, item) => {
		e.stopPropagation();
		if (item.disabled) return;
		if (item.onClick) item.onClick(e);
		if (!item.children) onClose?.();
	};
	
	useEffect(() => {
		return () => {
			if (!textOnly) {
				clearHoverClasses();
			}
		};
	}, [textOnly]);
	
	return (
		<Layout
			ref={ref}
			className={`contextMenu ${isSubmenu ? "contextMenu__submenu" : ""} ${textOnly ? "text-only" : ""} ${className}`}
			orientation="vertical"
			style={{
				position: isSubmenu ? "absolute" : "fixed",
				left: isSubmenu ? undefined : adjustedPosition.x,
				top: isSubmenu ? undefined : adjustedPosition.y,
				// Отключаем любые transition для позиции
				transition: "none"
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
						<Text variant="subtitle">{item.label}</Text>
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
					textOnly={textOnly}
				/>
			)}
		</Layout>
	);
};

export default React.memo(ContextMenu);