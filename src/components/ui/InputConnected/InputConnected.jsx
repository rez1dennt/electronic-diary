import UIComponent from "../UIComponent/UIComponent";
import { Text } from "../text/text";

import React, { useState, useRef, useEffect, forwardRef } from 'react';
import { useInputSuggestions } from "./InputConnectedContext";

export const ConnectableInput = forwardRef(({
    id,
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

    const { registerInput, unregisterInput, updateInput, inputs } = useInputSuggestions();

    const initial = (typeof children === "string" ? children : "") || "";
    const ctxValue = inputs[id]?.value ?? initial;
    const [value, setValue] = useState(ctxValue);

    // регистрируем в контексте
    useEffect(() => {
        if (!id) return;
        registerInput(id, { value, suggestions, isFocused: false });
        return () => unregisterInput(id);
    }, [id]);

    // обновление при изменении в контексте (например после выбора подсказки)
    useEffect(() => {
        const v = inputs[id]?.value;
        if (v !== undefined && v !== value) {
            setValue(v);
            onChange?.({ target: { value: v } });
        }
    }, [inputs[id]?.value]);

    // обновление списка подсказок
    useEffect(() => {
        updateInput(id, { suggestions });
    }, [suggestions]);

    const handleChange = (e) => {
        const newValue = e.target.value;
        setValue(newValue);
        updateInput(id, { value: newValue });
        onChange?.(e);

        // автодополнение (серый текст)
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
            setValue(autoCompleteText);
            updateInput(id, { value: autoCompleteText });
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
                    value={value}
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
