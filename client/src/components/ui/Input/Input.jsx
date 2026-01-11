import "./Input.scss";
import UIComponent from "../UIComponent/UIComponent";
import { Text } from "../text/text";
import React, { useState, useRef, forwardRef, useMemo, useCallback } from 'react';

// ✅ ОПТИМИЗАЦИЯ: Хук для дебаунса
const useDebounce = (value, delay) => {
  const [debouncedValue, setDebouncedValue] = useState(value);
  
  React.useEffect(() => {
    const handler = setTimeout(() => {
      setDebouncedValue(value);
    }, delay);
    
    return () => {
      clearTimeout(handler);
    };
  }, [value, delay]);
  
  return debouncedValue;
};

export const Input = React.memo(forwardRef(({
                                              value, // ✅ используем value вместо children
                                              onChange,
                                              placeholder = "",
                                              type = "text",
                                              disabled = false,
                                              error = false,
                                              suggestions = [],
                                              onSuggestionSelect,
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
  
  // ✅ ОПТИМИЗАЦИЯ: Дебаунс для автодополнения
  const debouncedValue = useDebounce(value, 150);
  
  // ✅ ОПТИМИЗАЦИЯ: Мемоизируем поиск подсказки
  const matchedSuggestion = useMemo(() => {
    if (suggestions.length === 0 || !debouncedValue) return null;
    
    const lowerValue = debouncedValue.toLowerCase();
    return suggestions.find(suggestion =>
      suggestion.toLowerCase().startsWith(lowerValue)
    );
  }, [suggestions, debouncedValue]);
  
  // Обновляем автодополнение при изменении matchedSuggestion
  React.useEffect(() => {
    if (matchedSuggestion && matchedSuggestion !== value) {
      setAutoCompleteText(matchedSuggestion);
      setShowAutoComplete(true);
    } else {
      setShowAutoComplete(false);
      setAutoCompleteText("");
    }
  }, [matchedSuggestion, value]);
  
  // ✅ ОПТИМИЗАЦИЯ: Мемоизируем обработчик изменения
  const handleChange = useCallback((e) => {
    onChange?.(e);
  }, [onChange]);
  
  // ✅ ОПТИМИЗАЦИЯ: Мемоизируем принятие автодополнения
  const acceptAutoComplete = useCallback(() => {
    if (autoCompleteText) {
      onChange?.({ target: { value: autoCompleteText } });
      onSuggestionSelect?.(autoCompleteText);
      setShowAutoComplete(false);
      setAutoCompleteText("");
    }
  }, [autoCompleteText, onChange, onSuggestionSelect]);
  
  // ✅ ОПТИМИЗАЦИЯ: Мемоизируем обработчик клавиш
  const handleKeyDown = useCallback((e) => {
    if (e.key === 'Tab' && showAutoComplete) {
      e.preventDefault();
      acceptAutoComplete();
    }
    props.onKeyDown?.(e);
  }, [showAutoComplete, acceptAutoComplete, props]);
  
  // ✅ ОПТИМИЗАЦИЯ: Мемоизируем переключение видимости пароля
  const togglePasswordVisibility = useCallback(() => {
    setIsMasked(prev => !prev);
  }, []);
  
  // ✅ ОПТИМИЗАЦИЯ: Мемоизируем классы
  const wrapperClasses = useMemo(() => [
    'input__field-wrapper',
    isFocused && 'input__field-wrapper--focused',
    error && 'input__field-wrapper--error',
    disabled && 'input__field-wrapper--disabled'
  ].filter(Boolean).join(' '), [isFocused, error, disabled]);
  
  return (
    <UIComponent className={`input ${className}`} {...props}>
      <UIComponent className={wrapperClasses}>
        {showAutoComplete && (
          <Text
            variant={variant}
            className="input__autocomplete"
          >
            {autoCompleteText}
          </Text>
        )}
        
        <input
          ref={localRef}
          type={type === "password" ? (isMasked ? "password" : "text") : type}
          value={value}
          onChange={handleChange}
          onFocus={() => setIsFocused(true)}
          onBlur={() => {
            setIsFocused(false);
            setShowAutoComplete(false);
          }}
          onKeyDown={handleKeyDown}
          placeholder={placeholder}
          disabled={disabled}
          className={`input__field input__field__${variant}`}
        />
        
        {type === "password" && value && (
          <button
            type="button"
            onClick={togglePasswordVisibility}
            className="input__toggle-visibility"
          >
            <Text variant="caption">
              {isMasked ? 'Показать' : 'Скрыть'}
            </Text>
          </button>
        )}
      </UIComponent>
    </UIComponent>
  );
}));

Input.displayName = 'Input';