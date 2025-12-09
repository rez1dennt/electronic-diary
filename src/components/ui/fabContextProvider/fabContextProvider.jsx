import React, { createContext, useContext, useState, useCallback, useMemo } from 'react';

const FabButtonContext = createContext({
    fabButton: null,
    setFabButton: () => {},
    clearFabButton: () => {}
});

export const useFabButton = () => useContext(FabButtonContext);

export const FabContextProvider = ({ children }) => {
    const [fabButton, setFabButton] = useState(null);
    
    const handleSetFabButton = useCallback((button) => {
        setFabButton(button);
    }, []);
    
    const handleClearFabButton = useCallback(() => {
        setFabButton(null);
    }, []);
    
    const value = useMemo(() => ({
        fabButton,
        setFabButton: handleSetFabButton,
        clearFabButton: handleClearFabButton
    }), [fabButton, handleSetFabButton, handleClearFabButton]);
    
    return (
        <FabButtonContext.Provider value={value}>
            {children}
        </FabButtonContext.Provider>
    );
};