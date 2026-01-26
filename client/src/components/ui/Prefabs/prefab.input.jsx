import "./prefabs.scss"
import React from "react";
import { ConnectableInput } from "../../ui/InputConnected/InputConnected";
import { InputSuggestionsProvider } from "../../../context/InputSuggestionsContext";
import { SuggestionsContainer } from "../InputConnected/SuggestionsContainer";
import { Layout } from "../layout/layout";


export const SuggestionInputPrefab = React.memo(({
    children,
    className,
    id,
    placeholder,
    suggestions,
    value,
    onChange,
    onSuggestionSelect,
    textWeight="regular",
    textSize="default",
    ...props
}) => {

    return (
        <InputSuggestionsProvider>
            <Layout className={`prefab__suggestion_input no-content-view ${className}`} scroll={false} {...props}>
                <ConnectableInput 
                    id={id}
                    value={value}
                    weight={textWeight}
                    size={textSize}
                    variant="display" 
                    suggestions={suggestions}
                    onChange={onChange}
                    onSuggestionSelect={onSuggestionSelect}
                    placeholder={placeholder}
                />

                <SuggestionsContainer 
                    scroll={true} 
                    activeId={id} 
                />
            </Layout>
        </InputSuggestionsProvider>
    )
})

export const SuggestionInputHeaderPrefab = React.memo(({
    children,
    className,
    id,
    placeholder,
    suggestions,
    value,
    onChange,
    onSuggestionSelect,
    textWeight="semibold",
    textSize="header-section",
    ...props
}) => {

    return (
        <SuggestionInputPrefab
            id={id}
            value={value}
            textWeight={textWeight}
            textSize={textSize} 
            suggestions={suggestions}
            onChange={onChange}
            onSuggestionSelect={onSuggestionSelect}
            placeholder={placeholder}
            className={className}
            {...props}
        ></SuggestionInputPrefab>
    )
})