import React, { createContext, useContext, useState } from "react";

const InputSuggestionsContext = createContext();

export const useInputSuggestions = () => useContext(InputSuggestionsContext);

export const InputSuggestionsProvider = ({ children }) => {
    // inputs[id] = { value, suggestions, isFocused }
    const [inputs, setInputs] = useState({});

    const registerInput = (id, data = {}) => {
        if (!id) return;
        setInputs(prev => ({
            ...prev,
            [id]: { ...(prev[id] || {}), ...data }
        }));
    };

    const unregisterInput = (id) => {
        if (!id) return;
        setInputs(prev => {
            const copy = { ...prev };
            delete copy[id];
            return copy;
        });
    };

    const updateInput = (id, data = {}) => {
        if (!id) return;
        setInputs(prev => ({
            ...prev,
            [id]: { ...(prev[id] || {}), ...data }
        }));
    };

    const selectSuggestion = (id, value) => {
        if (!id) return;
        setInputs(prev => ({
            ...prev,
            [id]: { ...(prev[id] || {}), value, isFocused: false }
        }));
    };

    return (
        <InputSuggestionsContext.Provider
            value={{ inputs, registerInput, unregisterInput, updateInput, selectSuggestion }}
        >
            {children}
        </InputSuggestionsContext.Provider>
    );
};
