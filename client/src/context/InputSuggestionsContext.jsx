// InputSuggestionsContext.jsx
import React, { createContext, useContext, useState, useCallback } from "react";

export const InputSuggestionsContext = createContext(null);

export const InputSuggestionsProvider = ({ children }) => {
  const [inputs, setInputs] = useState({});
  const [activeId, setActiveId] = useState(null);

  const registerInput = useCallback((id, data) => {
    setInputs(prev => ({
      ...prev,
      [id]: { ...(prev[id] || {}), ...data }
    }));
  }, []);

  const unregisterInput = useCallback((id) => {
    setInputs(prev => {
      const copy = { ...prev };
      delete copy[id];
      return copy;
    });
  }, []);

  const setFocused = useCallback((id, isFocused) => {
    setInputs(prev => ({
      ...prev,
      [id]: { ...(prev[id] || {}), isFocused }
    }));
    if (isFocused) setActiveId(id);
  }, []);

  return (
    <InputSuggestionsContext.Provider
      value={{
        inputs,
        activeId,
        registerInput,
        unregisterInput,
        setFocused
      }}
    >
      {children}
    </InputSuggestionsContext.Provider>
  );
};

export const useInputSuggestions = () => useContext(InputSuggestionsContext);
