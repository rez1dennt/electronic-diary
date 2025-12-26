import { useModalState, useModalActions } from '../context/modalContext';

export const useModalData = () => {
  const { stack } = useModalState();
  const { updateModalData } = useModalActions();
  const currentModal = stack[stack.length - 1];

  const getData = () => currentModal?.data || {};
  const setData = (newData) => {
    if (!currentModal) return;
    updateModalData(currentModal.id, newData);
  };
  const getField = (field) => currentModal?.data?.[field];
  const setField = (field, value) => setData({ ...getData(), [field]: value });

  return { getData, setData, getField, setField, id: currentModal?.id, stack };
};
