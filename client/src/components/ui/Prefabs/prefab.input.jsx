import "./prefabs.scss";
import React, { memo } from "react";
import { Layout } from "../layout/layout";
import { AutoInput } from "../InputView/Auto";
import { SuggestionsContainer } from "../InputView/SuggestionContainer";

export const SuggestionInputPrefab = memo(({
    className = "",
    id,
    placeholder,
    suggestions = [],
    textWeight = "regular",
    textSize = "default",
    widthAuto=false,
    onChange,
    onBlur,
    onKeyDown,
    ...props
}) => {
    return (
        <Layout
            className={`prefab__suggestion_input no-content-view ${className}`}
            scroll={false}
            {...props}
        >
            <AutoInput
                id={id}
                placeholder={placeholder}
                suggestions={suggestions}
                weight={textWeight}
                size={textSize}
                widthAuto={widthAuto}
                onChange={onChange}
                onBlur={onBlur}
                onKeyDown={onKeyDown}
            />

            {!!suggestions?.length && (
                <SuggestionsContainer
                    id={id}
                    suggestions={suggestions}
                />
            )}
        </Layout>
    );
});


export const SuggestionInputHeaderPrefab = memo((props) => (
    <SuggestionInputPrefab
        textWeight="semibold"
        textSize="header-section"
        {...props}
    />
));
