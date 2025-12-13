import React from "react";
import { useInputSuggestions } from "../../../hook/useInputSuggestions";
import { MenuContainer, MenuItem } from "../MenuButton/menuButton";
import { Layout } from "../layout/layout";

export const SuggestionsContainer = ({ activeId, maxItems = 10, className = "", scroll = false, ...props }) => {
    const { inputs, selectSuggestion } = useInputSuggestions();
    const data = inputs[activeId];

    if (!data || !data.isFocused) return null;

    const q = (data.value || "").toLowerCase();
    const filtered = (data.suggestions || []).filter(s =>
        s.toLowerCase().startsWith(q)
    );

    if (!filtered.length) return null;

    // ✅ Обработчик выбора подсказки
    const handleSuggestionClick = (suggestion) => {
        selectSuggestion(activeId, suggestion);
    };

    return (
        <Layout className={className} scroll={scroll} {...props}>
            <MenuContainer level={0}>
                {filtered.slice(0, maxItems).map((s, i) => (
                    <MenuItem key={i} onClick={() => handleSuggestionClick(s)}>
                        {s}
                    </MenuItem>
                ))}
            </MenuContainer>
        </Layout>
    );
};