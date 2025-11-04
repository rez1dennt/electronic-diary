import "./layout.scss";
import UIComponent from "../UIComponent/UIComponent";
import { useRef, useEffect } from "react";

export const Layout = ({
	                       orientation = "horizontal",
	                       children,
	                       space_between = false,
	                       scroll = false,
	                       className = "",
	                       ...props
                       }) => {
	const layoutRef = useRef(null);
	
	// Используем useEffect для добавления обработчика с passive: false
	useEffect(() => {
		const layoutElement = layoutRef.current;
		if (!layoutElement || !scroll || orientation !== "horizontal") return;
		
		const handleWheel = (e) => {
			e.preventDefault();
			layoutElement.scrollLeft += e.deltaY;
		};
		
		// Добавляем обработчик с { passive: false } чтобы можно было использовать preventDefault
		layoutElement.addEventListener('wheel', handleWheel, { passive: false });
		
		return () => {
			layoutElement.removeEventListener('wheel', handleWheel);
		};
	}, [scroll, orientation]);
	
	return (
		<UIComponent
			ref={layoutRef}
			className={`layout layout__${orientation} ${space_between ? 'layout__space-between' : ''} ${className}`}
			data-scroll={scroll}
			{...props}
		>
			{children}
		</UIComponent>
	);
};