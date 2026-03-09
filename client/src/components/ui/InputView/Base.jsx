import React, {
    forwardRef,
    useCallback,
    useEffect,
    useRef
} from "react";
import { useInputStore } from "../../../hook/useInputStore.Hooks";
import "./Input.scss";

export const BaseInput = React.memo(forwardRef(({
    id,
    placeholder = "",
    type = "text",
    disabled = false,
    error = false,
    className = "",
    size = "default",
    weight = "regular",
    onKeyDown,
    widthAuto = false,
    externalChars = 0, // 🔥 длина от autocomplete
    onChange,
    onFocus,
    onBlur,
    ...props
}, ref) => {
    const store = useInputStore();
    const innerRef = useRef(null);
    const isInternalChangeRef = useRef(false);

    const setRefs = useCallback((node) => {
        innerRef.current = node;
        if (typeof ref === "function") ref(node);
        else if (ref && typeof ref === "object") ref.current = node;
    }, [ref]);

    // ===============================
    // автоширина
    // ===============================
    const updateChars = useCallback((value) => {
        if (!widthAuto || !innerRef.current) return;

        const placeholderLen = placeholder?.length || 0;
        const valueLen = value?.length || 0;

        let len;

        if (valueLen > 0) {
            // 🔥 placeholder НЕ учитываем
            len = Math.max(valueLen, externalChars, 1);
        } else {
            // 🔥 когда пусто — учитываем placeholder
            len = Math.max(placeholderLen, externalChars, 1);
        }

        innerRef.current.style.setProperty("--chars", len);
    }, [widthAuto, placeholder, externalChars]);


    // sync initial value
    useEffect(() => {
        const value = store.getValue(id);
        if (innerRef.current) {
            innerRef.current.value = value;
            updateChars(value);
        }
    }, [id, store, updateChars]);

    useEffect(() => store.subscribe(id, (value) => {
        if (!innerRef.current) return;
        if (innerRef.current.value !== value) {
            innerRef.current.value = value;
        }
        updateChars(value);

        if (!isInternalChangeRef.current) {
            onChange?.({
                target: innerRef.current,
                currentTarget: innerRef.current,
                type: "change",
                source: "store",
            });
        }
    }), [id, onChange, store, updateChars]);

    const handleChange = useCallback((e) => {
        const value = e.target.value;
        isInternalChangeRef.current = true;
        store.setValue(id, value);
        isInternalChangeRef.current = false;
        updateChars(value);
        onChange?.(e);
    }, [id, onChange, store, updateChars]);

    const handleFocus = useCallback(() => {
        store.setFocused(id, true);
        onFocus?.();
    }, [id, onFocus, store]);

    const handleBlur = useCallback(() => {
        store.setFocused(id, false);
        onBlur?.();
    }, [id, onBlur, store]);

    const handleKeyDown = useCallback((e) => {
        onKeyDown?.(e);
    }, [onKeyDown]);

    return (
        <div className={`input ${className} ${error ? "is-error" : ""}`}>
            <input
                ref={setRefs}
                defaultValue={store.getValue(id)}
                type={type}
                onChange={handleChange}
                onFocus={handleFocus}
                onBlur={handleBlur}
                onKeyDown={handleKeyDown}
                placeholder={placeholder}
                disabled={disabled}
                className={`input__field text__size__${size} text__weight__${weight} ${widthAuto ? "width_auto" : ""}`}
                {...props}
            />
        </div>
    );
}));

BaseInput.displayName = "BaseInput";
