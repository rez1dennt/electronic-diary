import React, { memo, useCallback, useEffect, useMemo, useState } from "react";
import { Text } from "../text/text";
import { BaseInput } from "./Base";
import { useInputStore } from "../../../hook/useInputStore.Hooks";
import "./Input.scss";

export const AutoInput = memo(({
    id,
    suggestions = [],
    placeholder = "",
    size = "default",
    weight = "regular",
    className = "",
    widthAuto = false,
    onKeyDown,
    ...props
}) => {
    const store = useInputStore();
    const [value, setValue] = useState(() => store.getValue(id));

    // подписываемся на изменения
    useEffect(() => store.subscribe(id, setValue), [id, store]);

    const matched = useMemo(() => {
        const current = (value ?? "").trim().toLowerCase();
        if (!current) return "";
        const m = suggestions.find(s =>
            s.toLowerCase().startsWith(current)
        );
        return m && m !== value ? m : "";
    }, [value, suggestions]);

    const handleKeyDown = useCallback((e) => {
        if (e.key === "Tab" && matched) {
            e.preventDefault();
            store.setValue(id, matched);
        }

        onKeyDown?.(e);
    }, [id, matched, onKeyDown, store]);

    return (
        <div className={className}>
            {matched && (
                <Text className="input__autocomplete" size={size} weight={weight}>
                    {matched}
                </Text>
            )}

            <BaseInput
                id={id}
                placeholder={placeholder}
                size={size}
                weight={weight}
                onKeyDown={handleKeyDown}
                widthAuto={widthAuto}
                externalChars={matched.length} // 🔥 учитываем autocomplete
                {...props}
            />
        </div>
    );
});

AutoInput.displayName = "AutoInput";
