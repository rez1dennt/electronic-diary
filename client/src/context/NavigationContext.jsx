import React, { createContext, useContext, useRef, useState } from "react";

const NavbarContext = createContext(null);

export function NavbarProvider({ children }) {
    const [mode, setMode] = useState("default"); // default | edit | gradeView | ...
    const [meta, setMeta] = useState({});        // dirty, loading и т.п.

    // registry для action-handlers (НЕ вызывает ререндеры)
    const actionsRef = useRef({});

    const registerAction = (key, handler) => {
        console.log("register: ", key, handler);
        actionsRef.current[key] = handler;
    };

    const unregisterAction = (key) => {
        delete actionsRef.current[key];
    };

    const runAction = (key) => {
        const fn = actionsRef.current[key];
        if (fn) fn();
    };

    const value = {
        mode,
        setMode,
        meta,
        setMeta,
        registerAction,
        unregisterAction,
        runAction,
    };

    return (
        <NavbarContext.Provider value={value}>
            {children}
        </NavbarContext.Provider>
    );
}

export const useNavbar = () => useContext(NavbarContext);
