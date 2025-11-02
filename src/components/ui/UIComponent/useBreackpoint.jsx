import { useEffect, useState } from "react";

/**
 * Простой хук, который отслеживает ширину экрана и возвращает флаги.
 * Работает безопасно — не пытается читать window при SSR.
 */
export function useBreakpoint() {
    const isClient = typeof window !== "undefined";
    const [width, setWidth] = useState(isClient ? window.innerWidth : 1024);

    useEffect(() => {
        if (!isClient) return;
        const onResize = () => setWidth(window.innerWidth);
        window.addEventListener("resize", onResize);
        return () => window.removeEventListener("resize", onResize);
    }, [isClient]);

    return {
        width,
        isMobile: width <= 768,
        isTablet: width > 768 && width <= 1024,
        isDesktop: width > 1024,
    };
}
