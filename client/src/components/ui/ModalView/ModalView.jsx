import "./ModalView.scss";
import UIComponent from '../UIComponent/UIComponent';
import { Layout } from "../layout/layout";
import React, { useEffect, useState, useMemo } from "react";

export const Modal = ({
    open = false,
    onClose,
    children,
    className = "",
    
    navigation = false,
    initialView = "main",
    onViewChange,
    color, // ✅ Новый пропс для цвета
    ...props
}) => {
    const [currentView, setCurrentView] = useState(initialView);
    const [viewHistory, setViewHistory] = useState([initialView]);

    // Сброс состояния при закрытии/открытии модалки
    useEffect(() => {
        if (open && navigation) {
            setCurrentView(initialView);
            setViewHistory([initialView]);
        }
    }, [open, initialView, navigation]);

    // Блокируем скролл страницы, когда модалка открыта
    useEffect(() => {
        if (open) {
            document.body.style.overflow = "hidden";
        } else {
            document.body.style.overflow = "";
        }
        return () => {
            document.body.style.overflow = "";
        };
    }, [open]);

    // Навигация вперед
    const navigateTo = (viewName) => {
        if (!navigation) return;
        
        setViewHistory(prev => [...prev, viewName]);
        setCurrentView(viewName);
        onViewChange?.(viewName);
    };

    // Навигация назад
    const navigateBack = () => {
        if (!navigation || viewHistory.length <= 1) return;
        
        const newHistory = [...viewHistory];
        newHistory.pop();
        const previousView = newHistory[newHistory.length - 1];
        
        setViewHistory(newHistory);
        setCurrentView(previousView);
        onViewChange?.(previousView);
    };

    // Сброс к начальному виду
    const resetToMain = () => {
        if (!navigation) return;
        
        setCurrentView(initialView);
        setViewHistory([initialView]);
        onViewChange?.(initialView);
    };

    // ✅ Формируем классы с учетом цвета
    const modalClasses = useMemo(() => {
        const baseClasses = `modal__content ${className} ${navigation ? 'modal--with-navigation' : ''}`;
        
        if (color) {
            return `${baseClasses} modal--color-${color}`;
        }
        
        return baseClasses;
    }, [className, navigation, color]);

    if (!open) return null;

    // Функция для рендеринга контента
    const renderContent = () => {
        if (!navigation) {
            return children;
        }

        if (typeof children === "function") {
            return children({
                currentView,
                navigateTo,
                navigateBack,
                resetToMain,
                canGoBack: viewHistory.length > 1
            });
        }

        return children;
    };

    return (
        <UIComponent
            as="div"
            className={`modal__overlay`}
            onClick={onClose}
        >
            <Layout
                as="div"
                className={modalClasses} // ✅ Используем классы с цветом
                onClick={(e) => e.stopPropagation()}
                {...props}
                orientation="vertical"
            >
                {renderContent()}
            </Layout>
        </UIComponent>
    );
};