import "./ModalView.scss";
import UIComponent from '../UIComponent/UIComponent';
import { Layout } from "../layout/layout";
import React, { useEffect, useState, useMemo, useCallback } from "react";
import { ContentView } from "../ContentView/ContentView";

export const Modal = React.memo(({
                                   open = false,
                                   onClose,
                                   children,
                                   className = "",
                                   
                                   navigation = false,
                                   initialView = "main",
                                   onViewChange,
                                   color, // ✅ Новый пропс для цвета
                                   isFullscreen="",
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
  
  // ✅ ОПТИМИЗАЦИЯ: Блокируем скролл через CSS класс
  useEffect(() => {
    if (open) {
      document.body.classList.add('modal-open');
      document.body.style.willChange = 'overflow';
    } else {
      document.body.classList.remove('modal-open');
      document.body.style.willChange = 'auto';
    }
    return () => {
      document.body.classList.remove('modal-open');
      document.body.style.willChange = 'auto';
    };
  }, [open]);
  
  // ✅ ОПТИМИЗАЦИЯ: Мемоизируем навигацию вперед
  const navigateTo = useCallback((viewName) => {
    if (!navigation) return;
    
    setViewHistory(prev => [...prev, viewName]);
    setCurrentView(viewName);
    onViewChange?.(viewName);
  }, [navigation, onViewChange]);
  
  // ✅ ОПТИМИЗАЦИЯ: Мемоизируем навигацию назад
  const navigateBack = useCallback(() => {
    if (!navigation || viewHistory.length <= 1) return;
    
    const newHistory = [...viewHistory];
    newHistory.pop();
    const previousView = newHistory[newHistory.length - 1];
    
    setViewHistory(newHistory);
    setCurrentView(previousView);
    onViewChange?.(previousView);
  }, [navigation, viewHistory, onViewChange]);
  
  // ✅ ОПТИМИЗАЦИЯ: Мемоизируем сброс к начальному виду
  const resetToMain = useCallback(() => {
    if (!navigation) return;
    
    setCurrentView(initialView);
    setViewHistory([initialView]);
    onViewChange?.(initialView);
  }, [navigation, initialView, onViewChange]);
  
  // ✅ ОПТИМИЗАЦИЯ: Мемоизируем контекст навигации
  const navigationContext = useMemo(() => ({
    currentView,
    navigateTo,
    navigateBack,
    resetToMain,
    canGoBack: viewHistory.length > 1
  }), [currentView, navigateTo, navigateBack, resetToMain, viewHistory.length]);
  
  // ✅ Формируем классы с учетом цвета
  const modalClasses = useMemo(() => {
    const baseClasses = `modal__content ${className} ${navigation ? 'modal--with-navigation' : ''}`;
    
    if (color) {
      return `${baseClasses} modal--color-${color}`;
    }
    
    return baseClasses;
  }, [className, navigation, color]);
  
  // ✅ ОПТИМИЗАЦИЯ: Мемоизируем обработчик клика на overlay
  const handleOverlayClick = useCallback(() => {
    onClose?.();
  }, [onClose]);
  
  // ✅ ОПТИМИЗАЦИЯ: Мемоизируем обработчик клика на контент
  const handleContentClick = useCallback((e) => {
    e.stopPropagation();
  }, []);
  
  // Функция для рендеринга контента
  const renderContent = useCallback(() => {
    if (!navigation) {
      return children;
    }
    
    if (typeof children === "function") {
      return children(navigationContext);
    }
    
    return children;
  }, [navigation, children, navigationContext]);
  
  if (!open) return null;
  
  return (
    <UIComponent
      as="div"
      className={`modal__overlay ${isFullscreen ? 'fullscreen' : ''}`}
      onClick={handleOverlayClick}
    >
      <ContentView
        as="div"
        className={modalClasses}
        onClick={handleContentClick}
        {...props}
        orientation="vertical"
      >
        {renderContent()}
      </ContentView>
    </UIComponent>
  );
});

Modal.displayName = 'Modal';