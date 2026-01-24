import React, { createContext, useContext, useCallback, useMemo } from "react";

export const CardViewContext = createContext({
    orientation: "horizontal",
    selected: [],
    selectMode: null,
    toggleMode: false,
    shake: false,
    isCardActive: () => false,
    onCardClick: () => {}
});

// Хук для использования контекста
export const useCardView = () => useContext(CardViewContext);