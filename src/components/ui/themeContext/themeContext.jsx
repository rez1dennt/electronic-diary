import React, { createContext, useContext, useState, useEffect } from "react";

const ThemeContext = createContext(undefined);

export const ThemeProvider = ({ children, theme: propTheme }) => {
    const parentContext = useContext(ThemeContext);
    const isRoot = parentContext === undefined; // ← проверка: это root?

    // если это вложенный провайдер — наследуем от родителя
    const [theme, setTheme] = useState(
        propTheme || parentContext?.theme || "light"
    );

    // если родительская тема меняется — наследуем
    useEffect(() => {
        if (!propTheme && parentContext?.theme) {
            setTheme(parentContext.theme);
        }
    }, [parentContext?.theme, propTheme]);

    // если проп изменился — обновляем
    useEffect(() => {
        if (propTheme && propTheme !== theme) {
            setTheme(propTheme);
        }
    }, [propTheme]);

    // 🟢 только root управляет системной темой и body
    useEffect(() => {
        if (!isRoot) return;

        const systemDark = window.matchMedia("(prefers-color-scheme: dark)");
        const updateSystemTheme = () => {
            if (!propTheme) {
                setTheme(systemDark.matches ? "dark" : "light");
            }
        };
        updateSystemTheme();
        systemDark.addEventListener("change", updateSystemTheme);
        return () => systemDark.removeEventListener("change", updateSystemTheme);
    }, [isRoot, propTheme]);

    // 🟢 только root выставляет data-theme на body
    useEffect(() => {
        if (isRoot) {
            document.body.setAttribute("data-theme", theme);
        }
    }, [theme, isRoot]);

    const toggleTheme = () =>
        setTheme((t) => (t === "light" ? "dark" : "light"));

    return (
        <ThemeContext.Provider value={{ theme, setTheme, toggleTheme }}>
            {children}
        </ThemeContext.Provider>
    );
};

export const useTheme = () => useContext(ThemeContext);
