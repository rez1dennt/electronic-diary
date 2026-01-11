import UIComponent from "../UIComponent/UIComponent";
import { Text } from "../text/text";
import React, { useState, useRef, useEffect, forwardRef, useMemo, useCallback } from 'react';
import { useInputSuggestions } from "../../../hook/useInputSuggestions";

// ✅ ОПТИМИЗАЦИЯ: Хук для дебаунса
const useDebounce = (value, delay) => {
  const [debouncedValue, setDebouncedValue] = useState(value);
  
  useEffect(() => {
    const handler = setTimeout(() => {
      setDebouncedValue(value);
    }, delay);
    
    return () => {
      clearTimeout(handler);
    };
  }, [value, delay]);
  
  return debouncedValue;
};

export const ConnectableInput = React.memo(forwardRef(({
                                                         id,
                                                         value: externalValue,
                                                         onChange,
                                                         placeholder = "",
                                                         type = "text",
                                                         disabled = false,
                                                         error = false,
                                                         suggestions = [],
                                                         variant = "body",
                                                         className = "",
                                                         ...props
                                                       }, ref) => {
  const [isFocused, setIsFocused] = useState(false);
  const [isMasked, setIsMasked] = useState(type === "password");
  const [showAutoComplete, setShowAutoComplete] = useState(false);
  const [autoCompleteText, setAutoCompleteText] = useState("");
  const inputRef = useRef(null);
  const localRef = ref || inputRef;
  
  const { registerInput, unregisterInput, updateInput, inputs } = useInputSuggestions();
  
  const ctxValue = inputs[id]?.value ?? '';
  const displayValue = externalValue !== undefined ? externalValue : ctxValue;
  
  // ✅ ОПТИМИЗАЦИЯ: Дебаунс для автодополнения
  const debouncedValue = useDebounce(displayValue, 150);
  
  // регистрируем в контексте
  useEffect(() => {
    if (!id) return;
    registerInput(id, { value: displayValue, suggestions, isFocused: false });
    return () => unregisterInput(id);
  }, [id, registerInput, unregisterInput]);
  
  // Синхронизируем с внешним значением
  useEffect(() => {
    if (externalValue !== undefined && externalValue !== ctxValue) {
      updateInput(id, { value: externalValue });
    }
  }, [externalValue, ctxValue, id, updateInput]);
  
  // ✅ Слушаем изменения из контекста (при выборе подсказки)
  useEffect(() => {
    const currentValue = inputs[id]?.value;
    if (currentValue !== undefined && currentValue !== displayValue) {
      onChange?.({ target: { value: currentValue } });
      setShowAutoComplete(false);
      setAutoCompleteText("");
    }
  }, [inputs[id]?.value, displayValue, onChange]);
  
  // ✅ ОПТИМИЗАЦИЯ: Мемоизируем поиск подсказки
  const matchedSuggestion = useMemo(() => {
    if (suggestions.length === 0 || !debouncedValue) return null;
    
    const lowerValue = debouncedValue.toLowerCase();
    return suggestions.find(s => s.toLowerCase().startsWith(lowerValue));
  }, [suggestions, debouncedValue]);
  
  // Обновляем автодополнение при изменении matchedSuggestion
  useEffect(() => {
    if (matchedSuggestion && matchedSuggestion !== displayValue) {
      setAutoCompleteText(matchedSuggestion);
      setShowAutoComplete(true);
    } else {
      setShowAutoComplete(false);
      setAutoCompleteText("");
    }
  }, [matchedSuggestion, displayValue]);
  
  // ✅ ОПТИМИЗАЦИЯ: Мемоизируем обработчик изменения
  const handleChange = useCallback((e) => {
    const newValue = e.target.value;
    updateInput(id, { value: newValue });
    onChange?.(e);
  }, [id, updateInput, onChange]);
  
  // ✅ ОПТИМИЗАЦИЯ: Мемоизируем обработчик фокуса
  const handleFocus = useCallback(() => {
    setIsFocused(true);
    updateInput(id, { isFocused: true });
  }, [id, updateInput]);
  
  // ✅ ОПТИМИЗАЦИЯ: Мемоизируем обработчик потери фокуса
  const handleBlur = useCallback(() => {
    setTimeout(() => {
      setIsFocused(false);
      updateInput(id, { isFocused: false });
    }, 120);
  }, [id, updateInput]);
  
  // ✅ ОПТИМИЗАЦИЯ: Мемоизируем обработчик клавиш
  const handleKeyDown = useCallback((e) => {
    if (e.key === 'Tab' && showAutoComplete) {
      e.preventDefault();
      const newValue = autoCompleteText;
      updateInput(id, { value: newValue });
      onChange?.({ target: { value: newValue } });
      setShowAutoComplete(false);
      setAutoCompleteText("");
    }
    props.onKeyDown?.(e);
  }, [showAutoComplete, autoCompleteText, id, updateInput, onChange, props]);
  
  // ✅ ОПТИМИЗАЦИЯ: Мемоизируем классы
  const wrapperClasses = useMemo(() => [
    'input__field-wrapper',
    isFocused && 'input__field-wrapper--focused',
    error && 'input__field-wrapper--error',
    disabled && 'input__field-wrapper--disabled'
  ].filter(Boolean).join(' '), [isFocused, error, disabled]);
  
  return (
    <UIComponent className={`input ${className}`} {...props} data-scroll="false">
      <UIComponent className={wrapperClasses}>
        {showAutoComplete && (
          <Text variant={variant} className="input__autocomplete">
            {autoCompleteText}
          </Text>
        )}
        
        <input
          ref={localRef}
          type={type === "password" ? (isMasked ? "password" : "text") : type}
          value={displayValue}
          onChange={handleChange}
          onFocus={handleFocus}
          onBlur={handleBlur}
          onKeyDown={handleKeyDown}
          placeholder={placeholder}
          disabled={disabled}
          className={`input__field input__field__${variant}`}
        />
      </UIComponent>
    </UIComponent>
  );
}));

ConnectableInput.displayName = 'ConnectableInput';