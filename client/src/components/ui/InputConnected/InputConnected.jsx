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

const useDebounce = (value, delay) => {
  const [debounced, setDebounced] = useState(value);

  useEffect(() => {
    const t = setTimeout(() => setDebounced(value), delay);
    return () => clearTimeout(t);
  }, [value, delay]);

  return debounced;
};

export const ConnectableInput = memo(forwardRef(({
  id,
  value,
  onChange,
  suggestions = [],
  placeholder = "",
  type = "text",
  disabled = false,
  error = false,
  variant = "body",
  className = "",
  size = "default",
  weight = "regular",
  ...props
}, ref) => {
  const inputRef = ref || useRef(null);
  const { registerInput, unregisterInput, setFocused } = useInputSuggestions();

  const [showAutocomplete, setShowAutocomplete] = useState(false);
  const [autoText, setAutoText] = useState("");

  const debouncedValue = useDebounce(value, 120);

  useEffect(() => {
  registerInput(id, {
    suggestions,
    isFocused: false,
    onSelect: (value) => {
      onChange({ target: { value } });
      setShowAutocomplete(false);
    }
  });

  return () => unregisterInput(id);
}, [id, suggestions, onChange, registerInput, unregisterInput]);


  const matched = useMemo(() => {
    if (!debouncedValue) return null;
    const v = debouncedValue.toLowerCase();
    return suggestions.find(s => s.toLowerCase().startsWith(v));
  }, [debouncedValue, suggestions]);

  useEffect(() => {
    if (matched && matched !== value) {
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
    }
    props.onKeyDown?.(e);
  }, [showAutocomplete, autoText, onChange, props]);

  const wrapperClass = useMemo(() => [
    "input__field-wrapper",
    error && "input__field-wrapper--error",
    disabled && "input__field-wrapper--disabled"
  ].filter(Boolean).join(" "), [error, disabled]);

  const chars = useMemo(() => {
    if (showAutocomplete && autoText) {
      return autoText.length;
    }

    if (value && value.length > 0) {
      return value.length;
    }

    return placeholder?.length || 1;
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
          ref={inputRef}
          value={value}
          style={{
            "--chars": chars
          }}
          type={type}
          onChange={handleChange}
          onFocus={handleFocus}
          onBlur={handleBlur}
          onKeyDown={handleKeyDown}
          placeholder={placeholder}
          disabled={disabled}
          className={`input__field input__field__${variant} text__size__${size} text__weight__${weight}`}
        />
      </UIComponent>
    </UIComponent>
  );
}));

ConnectableInput.displayName = "ConnectableInput";
