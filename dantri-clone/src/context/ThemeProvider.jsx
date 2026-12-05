import { useCallback, useEffect, useMemo } from "react";
import { useLocalStorage } from "../hooks/useLocalStorage.js";
import { ThemeContext } from "./ThemeContext.js";

const THEME_STORAGE_KEY = "theme";
const THEMES = ["light", "dark"];

// Lấy theo cài đặt hđh
function getSystemTheme() {
    if (typeof window === "undefined" || !window.matchMedia) return "light";

    return window.matchMedia("(prefers-color-scheme: dark)").matches
        ? "dark"
        : "light";
}

export function ThemeProvider({ children }) {
    const [storedTheme, setTheme] = useLocalStorage(
        THEME_STORAGE_KEY,
        getSystemTheme()
    );
    const theme = THEMES.includes(storedTheme) ? storedTheme : getSystemTheme();

    useEffect(() => {
        document.documentElement.dataset.theme = theme;
    }, [theme]);

    const toggleTheme = useCallback(() => {
        setTheme(theme === "dark" ? "light" : "dark");
    }, [theme, setTheme]);

    const value = useMemo(
        () => ({ theme, isDark: theme === "dark", setTheme, toggleTheme }),
        [theme, setTheme, toggleTheme]
    );

    return (
        <ThemeContext.Provider value={value}>
            {children}
        </ThemeContext.Provider>
    );
}