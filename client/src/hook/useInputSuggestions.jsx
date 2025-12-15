import { useContext } from "react";
import { InputSuggestionsContext } from "../context/InputSuggestionsContext";

export const useInputSuggestions = () => useContext(InputSuggestionsContext);
