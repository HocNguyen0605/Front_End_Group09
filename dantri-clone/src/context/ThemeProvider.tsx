import { useCallback, useEffect, useMemo } from "react";
import type { ReactNode } from "react";
import { useLocalStorage } from "../hooks/useLocalStorage";
import { ThemeContext } from "./ThemeContext";
import type { Theme, ThemeContextValue } from "./ThemeContext";

const THEME_STORAGE_KEY = "theme";
const THEMES: Theme[] = ["light", "dark", "reading"];
interface ThemeProviderProps {
    children: ReactNode;
}

// Lấy theo cài đặt hđh
function getSystemTheme(): Theme  {
    if (typeof window === "undefined" || !window.matchMedia) return "light";

    return window.matchMedia("(prefers-color-scheme: dark)").matches
        ? "dark"
        : "light";
}

export function ThemeProvider({ children }: ThemeProviderProps) {
    const [storedTheme, setTheme] = useLocalStorage<Theme>(
        THEME_STORAGE_KEY,
        getSystemTheme()
    );
    const theme = THEMES.includes(storedTheme) ? storedTheme : getSystemTheme();

    useEffect(() => {
        document.documentElement.dataset.theme = theme;
    }, [theme]);

    const toggleTheme = useCallback(() => {
        const nextTheme =
            theme === "light" ? "dark" : theme === "dark" ? "reading" : "light";
        setTheme(nextTheme);
    }, [theme, setTheme]);

    const value = useMemo<ThemeContextValue>(
        () => ({ theme, isDark: theme === "dark", setTheme, toggleTheme }),
        [theme, setTheme, toggleTheme]
    );

    return (
        <ThemeContext.Provider value={value}>
            {children}
        </ThemeContext.Provider>
    );
}