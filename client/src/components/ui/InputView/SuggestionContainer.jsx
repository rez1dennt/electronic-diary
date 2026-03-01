import React, { memo, useCallback, useEffect, useMemo, useState } from "react";
import { Layout } from "../layout/layout";
import { MenuContainer, MenuItem } from "../MenuButton/menuButton";
import { Text } from "../text/text";
import { useInputStore } from "../../../hook/useInputStore.Hooks";
import "./Input.scss"

export const SuggestionsContainer = memo(({
    id,
    suggestions = [],
    maxItems = 10,
}) => {
    const store = useInputStore();
    const [value, setValue] = useState(() => store.getValue(id));
    const [focused, setFocused] = useState(() => store.isFocused(id));

    useEffect(() => store.subscribe(id, setValue), [id, store]);
    useEffect(() => store.subscribeFocus(id, setFocused), [id, store]);

    const filtered = useMemo(() => {
        if (!focused) return [];
        const q = (value ?? "").trim().toLowerCase();
        if (!q) return suggestions;
        return suggestions.filter(s => s.toLowerCase().includes(q));
    }, [focused, value, suggestions]);

    const handlePick = useCallback((s) => {
        store.setValue(id, s);
        // оставляем фокус в инпуте: не даём blur сработать раньше клика
        // поэтому клики делаем через onMouseDown ниже
    }, [id, store]);

    if (!filtered.length) return null;

    return (
        <Layout className="suggestionContainer" scroll={true}>
            <MenuContainer>
                {filtered.slice(0, maxItems).map((s) => (
                    <MenuItem
                        key={s}
                        onMouseDown={(e) => {
                            // важно: чтобы инпут не терял фокус ДО выбора
                            e.preventDefault();
                            handlePick(s);
                        }}
                    >
                        <Text weight="medium" size="default">{s}</Text>
                    </MenuItem>
                ))}
            </MenuContainer>
        </Layout>
    );
});

SuggestionsContainer.displayName = "SuggestionsContainer";
