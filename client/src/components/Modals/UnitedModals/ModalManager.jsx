import React from 'react';
import { useModalState, useModalActions } from '../../../context/modalContext';
import { Modal } from '../../ui/ModalView/ModalView';
import { TabBar } from './tabBar';

export const ModalManager = () => {
  const { stack } = useModalState();
  const { closeModal, nextStep, backStep } = useModalActions();

  if (!stack.length) return null;

  const currentModal = stack[stack.length - 1];
  const { Component, data, tabBarConfig, step, maxSteps } = currentModal;

  const canGoBack = step > 0;
  const canGoNext = step < maxSteps - 1;

  const tabProps = {
    ...tabBarConfig,
    onClose: closeModal,
    onNext: (tabBarConfig.onNext && canGoNext) ? tabBarConfig.onNext : nextStep,
    onBack: (tabBarConfig.onBack && canGoBack) ? tabBarConfig.onBack : backStep,
    showBack: canGoBack,
    showNext: canGoNext
  };

  return (
    <Modal open={true} onClose={closeModal}>
      <TabBar {...tabProps} />
      <Component 
        data={data} 
        close={closeModal} 
        step={step}
        maxSteps={maxSteps}
      />
    </Modal>
  );
};