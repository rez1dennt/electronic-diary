import { useModalState, useModalActions } from '../../../context/modalContext';
import { Modal } from '../../ui/ModalView/ModalView';
import { Text } from '../../ui/text/text';
import { ActionBar } from "../../ui/ActionBar/ActionBar"
import { ButtonMicroPrefab } from "../../ui/Prefabs/prefab.buttons"

export const ModalManager = () => {
  const { stack } = useModalState();
  const { closeModal, nextStep, backStep } = useModalActions();

  const currentModal = stack[stack.length - 1] || null;
  if (!currentModal) return null;

  const { Component, data, tabBarConfig = {}, step = 0, maxSteps = 1 } = currentModal;
  const canGoBack = step > 0;
  const canGoNext = step < maxSteps - 1;

  const handleNext = () => {
    if (canGoNext) {
      nextStep();
    }
  };

  const handleBack = () => {
    if (canGoBack) {
      backStep();
    }
  };

  const handleClose = () => closeModal();

  const toolsBar = canGoNext ? (
    <ButtonMicroPrefab
      className="actionBar__backButton"
      variant="primary"
      onClick={handleNext}
    >
      <Text weight="semibold">→</Text>
    </ButtonMicroPrefab>
  ) : null;

  return (
    
    <Modal
      open={true}
      onClose={handleClose}
      isFullscreen={tabBarConfig.fullscreen}
      disableClose={tabBarConfig.disableClose}
    >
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
