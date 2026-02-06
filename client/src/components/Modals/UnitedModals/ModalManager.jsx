import React from 'react';
import { useModalState, useModalActions } from '../../../context/modalContext';
import { Modal } from '../../ui/ModalView/ModalView';
import { Text } from '../../ui/text/text';

import { ActionBar } from "../../ui/ActionBar/ActionBar"
import { ButtonMicroPrefab } from "../../ui/Prefabs/prefab.buttons"

export const ModalManager = () => {
  const { stack } = useModalState();
  const { closeModal, nextStep, backStep } = useModalActions();

  if (!stack.length) return null;

  const currentModal = stack[stack.length - 1];
  const { Component, data, tabBarConfig = {}, step, maxSteps } = currentModal;

  // Используем useMemo для стабильных значений
  const { canGoBack, canGoNext } = React.useMemo(() => ({
    canGoBack: step > 0,
    canGoNext: step < maxSteps - 1
  }), [step, maxSteps]);

  // Стабильные обработчики
  const handleNext = React.useCallback(() => {
    if (canGoNext) {
      nextStep();
    }
  }, [canGoNext, nextStep]);

  const handleBack = React.useCallback(() => {
    if (canGoBack) {
      backStep();
    }
  }, [canGoBack, backStep]);

  const handleClose = React.useCallback(() => {
    closeModal();
  }, [closeModal]);

  // Стабильный toolsBar
  const toolsBar = React.useMemo(() => {
    return canGoNext ? (
      <ButtonMicroPrefab 
        className="actionBar__backButton" 
        variant="primary" 
        onClick={handleNext}
      >
        <Text weight="semibold">→</Text>
      </ButtonMicroPrefab>
    ) : null;
  }, [canGoNext, handleNext]);

  return (
    
    <Modal open={true} onClose={handleClose} isFullscreen={tabBarConfig.fullscreen} disableClose={tabBarConfig.disableClose}>
      <ActionBar 
        title={tabBarConfig.title} 
        handleBack={canGoBack ? handleBack : undefined}
        toolsBar={toolsBar}
        disableClose={tabBarConfig.disableClose || false}
        onClose={handleClose}
      />
      <Component
        key={currentModal.id}
        data={data} 
        close={handleClose} 
        step={step}
        maxSteps={maxSteps}
      />
    </Modal>
  );
};