import React, { useMemo, useCallback } from "react";
import { useInputSuggestions } from "../../../hook/useInputSuggestions";
import { MenuContainer, MenuItem } from "../MenuButton/menuButton";
import { Layout } from "../layout/layout";

export const SuggestionsContainer = React.memo(({ activeId, maxItems = 10, className = "", scroll = false, ...props }) => {
  const { inputs, selectSuggestion } = useInputSuggestions();
  const data = inputs[activeId];
  
  // ✅ ОПТИМИЗАЦИЯ: Мемоизируем фильтрацию
  const filtered = useMemo(() => {
    if (!data || !data.isFocused) return [];
    
    const q = (data.value || "").toLowerCase();
    return (data.suggestions || []).filter(s =>
      s.toLowerCase().startsWith(q)
    );
  }, [data]);
  
  // ✅ ОПТИМИЗАЦИЯ: Мемоизируем обработчик
  const handleSuggestionClick = useCallback((suggestion) => {
    selectSuggestion(activeId, suggestion);
  }, [activeId, selectSuggestion]);
  
  if (!data || !data.isFocused || filtered.length === 0) return null;
  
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
});

SuggestionsContainer.displayName = 'SuggestionsContainer';
