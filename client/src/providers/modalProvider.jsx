import React, { useState, useCallback, useMemo } from 'react';
import { ModalStateContext, ModalActionsContext } from '../context/modalContext';
import { ModalManager } from '../components/Modals/UnitedModals/ModalManager';

let idCounter = 0;

export const ModalProvider = ({ children }) => {
    const [stack, setStack] = useState([]);

    const openModal = useCallback((Component, data = {}, tabBarConfig = {}) => {
        const id = ++idCounter;
        const maxSteps = Component.maxSteps || 1;

        return new Promise(resolve => {
            setStack(prev => [
                ...prev,
                {
                    id,
                    Component,
                    data: { ...data, resolve },
                    tabBarConfig,
                    step: 0,
                    maxSteps,
                }
            ]);
        });
    }, []);


    const closeModal = useCallback((result = null) => {
        setStack(prev => {
            if (!prev.length) return prev;
            const last = prev[prev.length - 1];
            last.data?.resolve?.(result);
            return prev.slice(0, -1);
        });
    }, []);

    const closeAll = useCallback(() => {
        setStack(prev => {
            // вызываем resolve для всех открытых модалей
            prev.forEach(m => m.data?.resolve?.(null));
            return []; // очищаем стек
        });
    }, []);

    const replaceModal = useCallback(
        (Component, data = {}, tabBarConfig = {}) => {
            const maxSteps = Component.maxSteps || 1;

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
        },
        []
    );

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

    const updateTabBarConfig = useCallback((id, patch) => {
        setStack(prev =>
            prev.map(m =>
                m.id === id
                    ? { ...m, tabBarConfig: { ...m.tabBarConfig, ...patch } }
                    : m
            )
        );
    }, []);

    const stateValue = useMemo(() => ({ stack }), [stack]);
    const actionsValue = useMemo(() => ({
        openModal, closeModal, closeAll, replaceModal,
        nextStep, backStep, updateModalData, setStep, updateTabBarConfig
    }), [openModal, closeModal, closeAll, replaceModal, nextStep, backStep, updateModalData, setStep, updateTabBarConfig]);

    return (
        <ModalStateContext.Provider value={stateValue}>
            <ModalActionsContext.Provider value={actionsValue}>
                {children}
                <ModalManager />
            </ModalActionsContext.Provider>
        </ModalStateContext.Provider>
    );
};