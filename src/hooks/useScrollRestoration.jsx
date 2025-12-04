import { useEffect, useRef } from "react";
import { useLocation } from "react-router-dom";
import { useScroll } from "./ScrollContext.jsx";

export const useScrollRestoration = (containerSelector) => {
	const location = useLocation();
	const { saveScroll, getScroll } = useScroll();
	const observerRef = useRef(null);
	
	// Сохраняем позицию при уходе со страницы
	useEffect(() => {
		const handleScroll = () => {
			const container = containerSelector
				? document.querySelector(containerSelector)
				: document.scrollingElement || document.body;
			saveScroll(location.pathname, container.scrollTop || window.scrollY);
		};
		const container = containerSelector
			? document.querySelector(containerSelector)
			: window;
		container.addEventListener("scroll", handleScroll);
		return () => container.removeEventListener("scroll", handleScroll);
	}, [location.pathname, saveScroll, containerSelector]);
	
	// Восстанавливаем скролл
	useEffect(() => {
		const savedPosition = getScroll(location.pathname);
		const container = containerSelector
			? document.querySelector(containerSelector)
			: document.scrollingElement || document.body;
		
		if (!container) return;
		
		const restoreScroll = () => {
			if (container === document.scrollingElement || container === document.body) {
				window.scrollTo(0, savedPosition);
			} else {
				container.scrollTop = savedPosition;
			}
		};
		
		// Ставим сразу
		restoreScroll();
		
		// Подстраховка через requestAnimationFrame
		const raf = requestAnimationFrame(restoreScroll);
		
		// Наблюдаем за DOM, чтобы дождаться асинхронного контента
		const observer = new MutationObserver(() => {
			restoreScroll();
			if (observerRef.current) {
				observerRef.current.disconnect();
				observerRef.current = null;
			}
		});
		
		observer.observe(container, { childList: true, subtree: true });
		observerRef.current = observer;
		
		return () => {
			cancelAnimationFrame(raf);
			if (observerRef.current) observerRef.current.disconnect();
		};
	}, [location.pathname, getScroll, containerSelector]);
};