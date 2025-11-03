import "./Input.scss";
import UIComponent from "../UIComponent/UIComponent";
import { Text } from "../text/text";

import React, { useState, useRef, forwardRef } from 'react';

// code

export const Input = forwardRef(({
    onChange,
    placeholder = "",
    type = "text",
    disabled = false,
    error = false,
    suggestions = [],
    onSuggestionSelect,

    variant = "body",
    children,
    className = "",
    ...props
}, ref) => {
    const [isFocused, setIsFocused] = useState(false);
    const [isMasked, setIsMasked] = useState(type === "password");
    const [showAutoComplete, setShowAutoComplete] = useState(false);
    const [autoCompleteText, setAutoCompleteText] = useState("");
    const inputRef = useRef(null);
    const localRef = ref || inputRef;

    const handleChange = (e) => {
        const newValue = e.target.value;
        onChange?.(e);
        
        // Автодополнение
        if (suggestions.length > 0 && newValue) {
            const matchedSuggestion = suggestions.find(suggestion =>
                suggestion.toLowerCase().startsWith(newValue.toLowerCase())
            );
            if (matchedSuggestion && matchedSuggestion !== newValue) {
                setAutoCompleteText(matchedSuggestion);
                setShowAutoComplete(true);
            } else {
                setShowAutoComplete(false);
                setAutoCompleteText("");
            }
        } else {
            setShowAutoComplete(false);
            setAutoCompleteText("");
        }
    };

    const acceptAutoComplete = () => {
        if (autoCompleteText) {
            onChange?.({ target: { value: autoCompleteText } });
            onSuggestionSelect?.(autoCompleteText);
            setShowAutoComplete(false);
            setAutoCompleteText("");
        }
    };

    const handleKeyDown = (e) => {
        if (e.key === 'Tab' && showAutoComplete) {
            e.preventDefault();
            acceptAutoComplete();
        }
        props.onKeyDown?.(e);
    };

    const togglePasswordVisibility = () => {
        setIsMasked(!isMasked);
    };

    return (
        <UIComponent className={`input ${className}`} {...props}>
            <UIComponent
                className={`
                    input__field-wrapper
                    ${isFocused ? 'input__field-wrapper--focused' : ''}
                    ${error ? 'input__field-wrapper--error' : ''}
                    ${disabled ? 'input__field-wrapper--disabled' : ''}
                `}
            >
                {/* Автодополнение как подсказка */}
                {showAutoComplete && (
                    <Text 
                        variant={variant}
                        className="input__autocomplete"
                    >
                        {autoCompleteText}
                    </Text>
                )}
                
                {/* РЕАЛЬНЫЙ INPUT для ввода */}
                <input
                    ref={localRef}
                    type={type === "password" ? (isMasked ? "password" : "text") : type}
                    value={children}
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
                
                {/* Кнопка показа/скрытия пароля */}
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
});