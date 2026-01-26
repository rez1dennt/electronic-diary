import React, { memo, useMemo, useCallback } from "react";
import { useInputSuggestions } from "../../../hook/useInputSuggestions";
import { MenuContainer, MenuItem } from "../MenuButton/menuButton";
import { Layout } from "../layout/layout";
import { Text } from "../text/text";
import "./InputConnected.scss"

export const SuggestionsContainer = memo(({ maxItems = 10 }) => {
  const { inputs, activeId } = useInputSuggestions();
  const data = inputs[activeId];

  const filtered = useMemo(() => {
    if (!data?.isFocused) return [];
    return (data.suggestions || []);
  }, [data]);

  const handleClick = useCallback((value) => {
    data?.onSelect?.(value);
  }, [data]);

  if (!data || filtered.length === 0) return null;

  return (
    <Layout className="suggestionContainer">
      <MenuContainer>
        {filtered.slice(0, maxItems).map((s, i) => (
          <MenuItem key={i} onClick={() => handleClick(s)}>
            <Text weight="medium" size="default">{s}</Text>
          </MenuItem>
        ))}
      </MenuContainer>
    </Layout>
  );
});

SuggestionsContainer.displayName = "SuggestionsContainer";
