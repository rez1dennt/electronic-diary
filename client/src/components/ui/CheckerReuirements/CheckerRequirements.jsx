import { useState, useEffect, useMemo, createContext, useContext, useCallback } from "react";
import { Layout } from "../layout/layout";
import { CheckIcon } from "../icons/icons";
import { Text } from "../text/text";
import "./CheckerRequirements.scss"

// Контекст для обмена данными между CheckerRequirements и Requirement
const RequirementsContext = createContext(null);

export const CheckerRequirements = ({
                                      className,
                                      children,
                                      showsOnly,
                                      onAllValid,
                                      ...props
                                    }) => {
  const [requirements, setRequirements] = useState({});
  
  // Обновляем состояние требований
  const updateRequirement = useCallback((id, isValid) => {
    setRequirements(prev => ({
      ...prev,
      [id]: isValid
    }));
  }, []);
  
  // Удаляем требование при размонтировании
  const removeRequirement = useCallback((id) => {
    setRequirements(prev => {
      const newRequirements = { ...prev };
      delete newRequirements[id];
      return newRequirements;
    });
  }, []);
  
  // Проверяем, все ли требования выполнены
  const allValid = useMemo(() => {
    const requirementValues = Object.values(requirements);
    if (requirementValues.length === 0) return false;
    return requirementValues.every(value => value === true);
  }, [requirements]);
  
  // Вызываем колбэк, когда все требования выполнены
  useEffect(() => {
    if (onAllValid) {
      onAllValid(allValid);
    }
  }, [allValid, onAllValid]);
  
  const contextValue = useMemo(() => ({
    updateRequirement,
    removeRequirement
  }), [updateRequirement, removeRequirement]);
  
  return (
    <RequirementsContext.Provider value={contextValue}>
      <Layout
        className={`checkerRequirement ${className || ''}`}
        data-all-valid={allValid}
        orientation="vertical"
        {...props}
      >
        {children}
      </Layout>
    </RequirementsContext.Provider>
  );
};

export const Requirement = ({
                              className,
                              requirement,
                              onCheck,
                              children,
                              ...props
                            }) => {
  const [isValid, setIsValid] = useState(false);
  const [requirementId] = useState(() => Math.random().toString(36).substr(2, 9));
  const context = useContext(RequirementsContext);
  
  // Оптимизированная проверка с кэшированием
  const checkRequirement = useCallback(() => {
    if (!onCheck) return false;
    
    try {
      const result = onCheck();
      const newIsValid = Boolean(result);
      
      if (newIsValid !== isValid) {
        setIsValid(newIsValid);
        if (context?.updateRequirement) {
          context.updateRequirement(requirementId, newIsValid);
        }
      }
      
      return newIsValid;
    } catch (error) {
      console.error("Error checking requirement:", error);
      return false;
    }
  }, [onCheck, isValid, context, requirementId]);
  
  // ✅ ОПТИМИЗАЦИЯ: Используем requestIdleCallback вместо RAF
  useEffect(() => {
    if (!onCheck) return;
    
    let idleId;
    let timeoutId;
    const CHECK_INTERVAL = 200; // Проверяем каждые 200мс в idle время
    
    const scheduleCheck = () => {
      // Используем requestIdleCallback если доступен, иначе setTimeout
      if ('requestIdleCallback' in window) {
        idleId = requestIdleCallback(() => {
          checkRequirement();
          timeoutId = setTimeout(scheduleCheck, CHECK_INTERVAL);
        }, { timeout: 500 }); // Гарантируем выполнение в течение 500мс
      } else {
        timeoutId = setTimeout(() => {
          checkRequirement();
          scheduleCheck();
        }, CHECK_INTERVAL);
      }
    };
    
    // Начальная проверка
    checkRequirement();
    
    // Запускаем периодическую проверку
    scheduleCheck();
    
    return () => {
      if (idleId && 'cancelIdleCallback' in window) {
        cancelIdleCallback(idleId);
      }
      if (timeoutId) {
        clearTimeout(timeoutId);
      }
      if (context?.removeRequirement) {
        context.removeRequirement(requirementId);
      }
    };
  }, [checkRequirement, context, requirementId, onCheck]);
  
  // Также проверяем при изменении зависимости onCheck
  useEffect(() => {
    if (onCheck) {
      checkRequirement();
    }
  }, [onCheck, checkRequirement]);
  
  return (
    <Layout
      className={`requirement ${className || ''} ${isValid ? 'requirement__valid' : ''}`}
      data-valid={isValid}
      {...props}
    >
      <CheckIcon className={`requirement-icon ${isValid ? "requirement-icon__valid" : ""}`} />
      <Text>{children}</Text>
    </Layout>
  );
};

// Хук для удобного использования требований
export const useRequirement = (checkFn) => {
  const [isValid, setIsValid] = useState(false);
  const [requirementId] = useState(() => Math.random().toString(36).substr(2, 9));
  const context = useContext(RequirementsContext);
  
  const check = useCallback(() => {
    if (!checkFn) return false;
    
    try {
      const result = checkFn();
      const newIsValid = Boolean(result);
      
      if (newIsValid !== isValid) {
        setIsValid(newIsValid);
        if (context?.updateRequirement) {
          context.updateRequirement(requirementId, newIsValid);
        }
      }
      
      return newIsValid;
    } catch (error) {
      console.error("Error in requirement check:", error);
      return false;
    }
  }, [checkFn, isValid, context, requirementId]);
  
  useEffect(() => {
    return () => {
      if (context?.removeRequirement) {
        context.removeRequirement(requirementId);
      }
    };
  }, [context, requirementId]);
  
  useEffect(() => {
    if (checkFn) {
      check();
    }
  }, [checkFn, check]);
  
  return { isValid, check };
};