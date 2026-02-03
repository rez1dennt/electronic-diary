import React, { useState, useCallback, useMemo } from 'react';
import { ModalStateContext, ModalActionsContext } from '../context/modalContext';
import { ModalManager } from '../components/Modals/UnitedModals/ModalManager';

let idCounter = 0;

export const ModalProvider = ({ children }) => {
    const [stack, setStack] = useState([]);

    const openModal = useCallback((Component, data = {}, tabBarConfig = {}) => {
        const id = ++idCounter;
        
        // УДАЛИТЬ ЭТУ СТРОКУ: ModalLogin.maxSteps = 2;
        // Вместо этого просто получаем maxSteps из компонента
        const maxSteps = Component.maxSteps || 1;

        setStack(prev => [...prev, {
            id,
            Component,
            data,
            tabBarConfig,
            step: 0,
            maxSteps,
            isFullscreen: false,
        }]);
        return new Promise(resolve => {
            setStack(prev => prev.map(m => m.id === id ? { ...m, data: { ...m.data, resolve } } : m));
        });
    }, []);

    const closeModal = useCallback(() => {
        setStack(prev => {
            if (!prev.length) return prev;
            const last = prev[prev.length - 1];
            last.data?.resolve?.(null);
            return prev.slice(0, -1);
        });
    }, []);

    const replaceModal = useCallback((Component, data = {}, tabBarConfig = {}, maxSteps = 1) => {
        setStack(prev => {
            const newStack = prev.slice(0, -1);
            newStack.push({
                id: ++idCounter,
                Component,
                data,
                tabBarConfig,
                step: 0,
                maxSteps
            });
            return newStack;
        });
    }, []);

    const nextStep = useCallback(() => {
        setStack(prev => prev.map((m, i) =>
            i === prev.length - 1 && m.step < m.maxSteps - 1
                ? { ...m, step: m.step + 1 }
                : m
        ));
    }, []);

    const backStep = useCallback(() => {
        setStack(prev => prev.map((m, i) =>
            i === prev.length - 1 && m.step > 0
                ? { ...m, step: m.step - 1 }
                : m
        ));
    }, []);

    const setStep = useCallback((step) => {
        setStack(prev => prev.map((m, i) => {
            if (i === prev.length - 1) {
                // Проверяем, что шаг в пределах допустимых границ
                const newStep = Math.max(0, Math.min(step, m.maxSteps - 1));
                return { ...m, step: newStep };
            }
            return m;
        }));
    }, []);

    const updateModalData = useCallback((id, newData) => {
        setStack(prev => prev.map(m => m.id === id ? { ...m, data: { ...m.data, ...newData } } : m));
    }, []);

    const stateValue = useMemo(() => ({ stack }), [stack]);
    const actionsValue = useMemo(() => ({
        openModal, closeModal, replaceModal,
        nextStep, backStep, updateModalData, setStep
    }), [openModal, closeModal, replaceModal, nextStep, backStep, updateModalData, setStep]);

    return (
        <ModalStateContext.Provider value={stateValue}>
            <ModalActionsContext.Provider value={actionsValue}>
                {children}
                <ModalManager />
            </ModalActionsContext.Provider>
        </ModalStateContext.Provider>
    );
};