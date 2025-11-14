import React, { createContext, useContext, useState, useEffect } from "react";

const ThemeContext = createContext(undefined);

export const ThemeProvider = ({ children, theme: propTheme }) => {
    const parentContext = useContext(ThemeContext);
    const isRoot = parentContext === undefined;

    // Состояние для выбранной темы и текущей темы
    const [selectedTheme, setSelectedTheme] = useState(
        propTheme || parentContext?.selectedTheme || "system"
    );
    const [currentTheme, setCurrentTheme] = useState("light");

    // Функция для обновления текущей темы
    const updateCurrentTheme = () => {
        if (selectedTheme === "system") {
            // Берем тему с устройства
            const systemTheme = window.matchMedia("(prefers-color-scheme: dark)").matches ? "dark" : "light";
            setCurrentTheme(systemTheme);
        } else {
            // Используем выбранную тему
            setCurrentTheme(selectedTheme);
        }
    };

    // Обновляем текущую тему при изменении selectedTheme
    useEffect(() => {
        updateCurrentTheme();
    }, [selectedTheme]);

    // Наследование от родителя
    useEffect(() => {
        if (!propTheme && parentContext?.selectedTheme) {
            setSelectedTheme(parentContext.selectedTheme);
        }
    }, [parentContext?.selectedTheme, propTheme]);

    // Обновление при изменении пропа
    useEffect(() => {
        if (propTheme && propTheme !== selectedTheme) {
            setSelectedTheme(propTheme);
        }
    }, [propTheme]);

    // Слушаем изменения системной темы (только если выбрана системная)
    useEffect(() => {
        if (!isRoot) return;

        const systemDark = window.matchMedia("(prefers-color-scheme: dark)");
        const handleSystemChange = () => {
            if (selectedTheme === "system") {
                updateCurrentTheme(); // Немедленно обновляем тему
            }
        };
        
        systemDark.addEventListener("change", handleSystemChange);
        return () => systemDark.removeEventListener("change", handleSystemChange);
    }, [isRoot, selectedTheme]);

    // Установка data-theme на body (только root)
    useEffect(() => {
        if (isRoot) {
            document.body.setAttribute("data-theme", currentTheme); // Всегда "light" или "dark"
        }
    }, [currentTheme, isRoot]);

    const setTheme = (theme) => {
        setSelectedTheme(theme); // "system", "light", "dark"
        // currentTheme обновится автоматически в useEffect
    };

    const toggleTheme = () => {
        const themes = ["system", "light", "dark"];
        const currentIndex = themes.indexOf(selectedTheme);
        const nextIndex = (currentIndex + 1) % themes.length;
        setSelectedTheme(themes[nextIndex]);
    };

    return (
        <ThemeContext.Provider value={{ 
            theme: currentTheme,        // Текущая тема ("light" или "dark")
            selectedTheme,              // Выбранная тема ("system", "light", "dark")
            setTheme, 
            toggleTheme 
        }}>
            {children}
        </ThemeContext.Provider>
    );
};

export const useTheme = () => useContext(ThemeContext);