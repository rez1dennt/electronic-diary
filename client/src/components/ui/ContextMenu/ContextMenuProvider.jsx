import React, { createContext, useContext, useState, useCallback } from "react";
import ContextMenu from "./ContextMenu.jsx";

const ContextMenuContext = createContext();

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

export const useContextMenu = () => {
    const context = useContext(ContextMenuContext);
    if (!context) {
        throw new Error("useContextMenu must be used within a ContextMenuProvider");
    }
    return context;
};