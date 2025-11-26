import React from "react";
import { useInputSuggestions } from "./InputConnectedContext";
import { MenuContainer, MenuItem } from "../MenuButton/menuButton";
import { Layout } from "../layout/layout";

export const SuggestionsContainer = ({ activeId, maxItems = 10, className = "", scroll= false }) => {
    const { inputs, selectSuggestion } = useInputSuggestions();
    const data = inputs[activeId];

    if (!data || !data.isFocused) return null;

    const q = (data.value || "").toLowerCase();
    const filtered = (data.suggestions || []).filter(s =>
        s.toLowerCase().startsWith(q)
    );

    if (!filtered.length) return null;

    return (
        <Layout className={className} scroll={scroll}>
            <MenuContainer level={0}>
                {filtered.slice(0, maxItems).map((s, i) => (
                    <MenuItem key={i} onClick={() => selectSuggestion(activeId, s)}>
                        {s}
                    </MenuItem>
                ))}
            </MenuContainer>
        </Layout>
    );
};
