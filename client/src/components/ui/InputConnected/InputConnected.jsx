import React, {
  forwardRef,
  memo,
  useCallback,
  useEffect,
  useMemo,
  useRef,
  useState
} from "react";
import UIComponent from "../UIComponent/UIComponent";
import { Text } from "../text/text";
import { useInputSuggestions } from "../../../hook/useInputSuggestions";

export const ConnectableInput = memo(
  forwardRef(({
    id,
    value,
    onChange,
    suggestions = [],
    placeholder = "",
    type = "text",
    disabled = false,
    error = false,
    className = "",
    size = "default",
    weight = "regular",
    ...props
  }, ref) => {
    const innerRef = useRef(null);
    const isRegisteredRef = useRef(false);


    // ✅ правильное объединение ref
    const setRefs = useCallback((node) => {
      innerRef.current = node;

      if (typeof ref === "function") {
        ref(node);
      } else if (ref && typeof ref === "object") {
        ref.current = node;
      }
    }, [ref]);

    const { registerInput, unregisterInput, setFocused } = useInputSuggestions();

    const [showAutocomplete, setShowAutocomplete] = useState(false);
    const [autoText, setAutoText] = useState("");

    const getLiveValue = useCallback(() => {
      return (innerRef.current?.value ?? value ?? "").toString();
    }, [value]);

    const handleSelect = useCallback((v) => {
      onChange({ target: { value: v } });
      setShowAutocomplete(false);
    }, [onChange]);

    useEffect(() => {
      if (isRegisteredRef.current) return;

      registerInput(id, {
        suggestions,
        isFocused: false,
        onSelect: handleSelect
      });

      isRegisteredRef.current = true;

      return () => {
        unregisterInput(id);
        isRegisteredRef.current = false;
      };
    }, [id, registerInput, unregisterInput, handleSelect]);


    const matched = useMemo(() => {
      const current = getLiveValue().trim();
      if (!current) return null;
      const v = current.toLowerCase();
      return suggestions.find(s => s.toLowerCase().startsWith(v)) ?? null;
    }, [suggestions, getLiveValue]);

    useEffect(() => {
      const current = (value ?? "").toString();
      if (matched && matched !== current) {
        setAutoText(matched);
        setShowAutocomplete(true);
      } else {
        setShowAutocomplete(false);
        setAutoText("");
      }
    }, [matched, value]);

    const handleChange = useCallback((e) => {
      onChange(e);
    }, [onChange]);

    const handleFocus = useCallback(() => {
      setFocused(id, true);
    }, [id, setFocused]);

    const handleBlur = useCallback(() => {
      setTimeout(() => {
        setFocused(id, false);
        setShowAutocomplete(false);
      }, 100);
    }, [id, setFocused]);

    const handleKeyDown = useCallback((e) => {
      if (e.key === "Tab" && showAutocomplete) {
        e.preventDefault();
        onChange({ target: { value: autoText } });
        setShowAutocomplete(false);
        return;
      }
      props.onKeyDown?.(e);
    }, [showAutocomplete, autoText, onChange, props]);

    const wrapperClass = useMemo(() => [
      "input__field-wrapper",
      error && "input__field-wrapper--error",
      disabled && "input__field-wrapper--disabled"
    ].filter(Boolean).join(" "), [error, disabled]);

    const chars = useMemo(() => {
      const base = (showAutocomplete && autoText)
        ? autoText
        : ((value ?? "") || placeholder || " ");
      return base.length || 1;
    }, [showAutocomplete, autoText, value, placeholder]);

    return (
      <UIComponent className={`input ${className}`}>
        <UIComponent className={wrapperClass}>
          {showAutocomplete && (
            <Text className="input__autocomplete" size={size} weight={weight}>
              {autoText}
            </Text>
          )}

          <input
            ref={setRefs}   // 🔥 ВАЖНО
            value={value ?? ""}
            style={{ "--chars": chars }}
            type={type}
            onChange={handleChange}
            onFocus={handleFocus}
            onBlur={handleBlur}
            onKeyDown={handleKeyDown}
            placeholder={placeholder}
            disabled={disabled}
            className={`input__field text__size__${size} text__weight__${weight}`}
          />
        </UIComponent>
      </UIComponent>
    );
  })
);

ConnectableInput.displayName = "ConnectableInput";
