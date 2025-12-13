import { createContext, useState, useCallback } from "react";
import ContextMenu from "../components/ui/ContextMenu/ContextMenu.jsx";

export const ContextMenuContext = createContext();

export const ContextMenuProvider = ({ children }) => {
    const [menuState, setMenuState] = useState({
        isOpen: false,
        x: 0,
        y: 0,
        items: [],
        options: {}
    });

    const openContextMenu = useCallback((x, y, items, options = {}) => {
        setMenuState({
            isOpen: true,
            x,
            y,
            items,
            options
        });
    }, []);

    const closeContextMenu = useCallback(() => {
        setMenuState(prev => ({ ...prev, isOpen: false }));
    }, []);

    return (
        <ContextMenuContext.Provider value={{ openContextMenu, closeContextMenu }}>
            {children}

            {menuState.isOpen && (
                <ContextMenu
                    x={menuState.x}
                    y={menuState.y}
                    items={menuState.items}
                    onClose={closeContextMenu}
                    {...menuState.options}
                />
            )}
        </ContextMenuContext.Provider>
    );
};