import { useLayoutEffect } from "react";

export function useStickyGroups(containerSelector = ".layout__sticky", enabled = true) {
    useLayoutEffect(() => {
        if (!enabled) return; // если не нужно (например на мобилке) — не делаем ничего

        const container = document.querySelector(containerSelector);
        if (!container) return;

        const stickies = container.querySelectorAll(".sticky__scroll");
        const observers = [];

        // Считываем gap из CSS
        const containerStyle = getComputedStyle(container);
        // пытаемся взять gap или CSS переменную --gap-default
        const gap = parseFloat(containerStyle.gap) || parseFloat(containerStyle.getPropertyValue('--gap-default')) || 0;

        stickies.forEach(sticky => {
            const nextLayout = sticky.nextElementSibling;
            if (!nextLayout || !nextLayout.classList.contains("layout")) return;

            const ro = new ResizeObserver(entries => {
                for (const entry of entries) {
                    const stickyEl = entry.target;

                    // Ширина sticky с учетом padding/border
                    const width =
                        entry.borderBoxSize?.[0]?.inlineSize ??
                        stickyEl.getBoundingClientRect().width;

                    const nextLayout = stickyEl.nextElementSibling;
                    if (nextLayout) {
                        // Вычитаем gap
                        const offset = width + gap;
                        nextLayout.style.marginLeft = `-${offset}px`;
                    }
                }
            });

            ro.observe(sticky);
            observers.push(ro);
        });

        return () => observers.forEach(o => o.disconnect());
    }, [containerSelector, enabled]);
}
