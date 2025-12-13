import { useContext } from "react";
import { ThemeContext } from "../context/ThemeContext";

export const useTheme = () => {
    const context = useContext(ThemeContext);
    
    if (context === undefined) {
        throw new Error(
            "useTheme must be used within a ThemeProvider. " +
            "Make sure you have wrapped your app with <ThemeProvider>."
        );
    }
    
    return context;
};