import React, { createContext, useContext } from 'react';

export const ModalStateContext = createContext(null);
export const ModalActionsContext = createContext(null);

export const useModalState = () => {
  const ctx = useContext(ModalStateContext);
  if (!ctx) throw new Error('useModalState must be used within ModalProvider');
  return ctx;
};

export const useModalActions = () => {
  const ctx = useContext(ModalActionsContext);
  if (!ctx) throw new Error('useModalActions must be used within ModalProvider');
  return ctx;
};
