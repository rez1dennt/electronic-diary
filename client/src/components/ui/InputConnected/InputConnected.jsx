import UIComponent from "../UIComponent/UIComponent";
import { Text } from "../text/text";
import React, { useState, useRef, useEffect, forwardRef } from 'react';
import { useInputSuggestions } from "../../../hook/useInputSuggestions";

export const ConnectableInput = forwardRef(({
    id,
    value: externalValue,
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

    const { registerInput, unregisterInput, updateInput, inputs } = useInputSuggestions();

    const ctxValue = inputs[id]?.value ?? '';
    const displayValue = externalValue !== undefined ? externalValue : ctxValue;

    // регистрируем в контексте
    useEffect(() => {
        if (!id) return;
        registerInput(id, { value: displayValue, suggestions, isFocused: false });
        return () => unregisterInput(id);
    }, [id]);

    // Синхронизируем с внешним значением
    useEffect(() => {
        if (externalValue !== undefined && externalValue !== ctxValue) {
            updateInput(id, { value: externalValue });
        }
    }, [externalValue]);

    // ✅ Слушаем изменения из контекста (при выборе подсказки)
    useEffect(() => {
        const currentValue = inputs[id]?.value;
        if (currentValue !== undefined && currentValue !== displayValue) {
            // Вызываем onChange когда значение меняется через контекст
            onChange?.({ target: { value: currentValue } });
            setShowAutoComplete(false);
            setAutoCompleteText("");
        }
    }, [inputs[id]?.value]);

    const handleChange = (e) => {
        const newValue = e.target.value;
        updateInput(id, { value: newValue });
        onChange?.(e);

        // автодополнение
        if (suggestions.length > 0 && newValue) {
            const match = suggestions.find(s => s.toLowerCase().startsWith(newValue.toLowerCase()));
            if (match && match !== newValue) {
                setAutoCompleteText(match);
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

    const handleFocus = () => {
        setIsFocused(true);
        updateInput(id, { isFocused: true });
    };

    const handleBlur = () => {
        setTimeout(() => {
            setIsFocused(false);
            updateInput(id, { isFocused: false });
        }, 120);
    };

    const handleKeyDown = (e) => {
        if (e.key === 'Tab' && showAutoComplete) {
            e.preventDefault();
            const newValue = autoCompleteText;
            updateInput(id, { value: newValue });
            onChange?.({ target: { value: newValue } });
            setShowAutoComplete(false);
            setAutoCompleteText("");
        }
        props.onKeyDown?.(e);
    };

    return (
        <UIComponent className={`input ${className}`} {...props} data-scroll="false">
            <UIComponent
                className={`
                    input__field-wrapper
                    ${isFocused ? 'input__field-wrapper--focused' : ''}
                    ${error ? 'input__field-wrapper--error' : ''}
                    ${disabled ? 'input__field-wrapper--disabled' : ''}
                `}
            >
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
});