import React, { createContext, useContext, useMemo, useRef, useState, useEffect } from "react";

export const InputStoreContext = createContext(null);

export const InputStoreProvider = ({ children }) => {
    const valuesRef = useRef({});
    const focusRef = useRef({});         // { [id]: boolean }
    const listenersRef = useRef({});     // { [id]: Set(fn) }
    const focusListenersRef = useRef({}); // { [id]: Set(fn) }

    const ensureSet = (map, id) => {
        if (!map.current[id]) map.current[id] = new Set();
        return map.current[id];
    };

    const api = useMemo(() => {
        const setValue = (id, value) => {
            if (valuesRef.current[id] === value) return;
            valuesRef.current[id] = value;
            listenersRef.current[id]?.forEach((fn) => fn(value));
        };

        const getValue = (id) => valuesRef.current[id] ?? "";

        const subscribe = (id, fn) => {
            const set = ensureSet(listenersRef, id);
            set.add(fn);
            return () => set.delete(fn);
        };

        const setFocused = (id, isFocused) => {
            focusRef.current[id] = !!isFocused;
            focusListenersRef.current[id]?.forEach((fn) => fn(!!isFocused));
        };

        const isFocused = (id) => !!focusRef.current[id];

        const subscribeFocus = (id, fn) => {
            const set = ensureSet(focusListenersRef, id);
            set.add(fn);
            return () => set.delete(fn);
        };

        return {
            setValue,
            getValue,
            subscribe,
            setFocused,
            isFocused,
            subscribeFocus,
        };
    }, []);

    return (
        <InputStoreContext.Provider value={api}>
            {children}
        </InputStoreContext.Provider>
    );
};
