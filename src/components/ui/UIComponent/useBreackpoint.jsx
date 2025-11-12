import { useEffect, useState, useRef } from "react";

export function useBreakpoint() {
	const [width, setWidth] = useState(1024);
	const timeoutRef = useRef(null); // Убрано NodeJS.Timeout
	
	useEffect(() => {
		const handleResize = () => {
			if (timeoutRef.current) {
				clearTimeout(timeoutRef.current);
			}
			
			timeoutRef.current = setTimeout(() => {
				setWidth(window.innerWidth);
			}, 150);
		};
		
		// Устанавливаем начальное значение
		setWidth(window.innerWidth);
		
		window.addEventListener("resize", handleResize);
		return () => {
			window.removeEventListener("resize", handleResize);
			if (timeoutRef.current) {
				clearTimeout(timeoutRef.current);
			}
		};
	}, []);
	
	return {
		width,
		isMobile: width < 768,
		isTablet: width >= 768 && width < 1024,
		isDesktop: width >= 1024,
	};
}