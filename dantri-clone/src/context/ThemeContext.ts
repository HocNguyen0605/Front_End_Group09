import { createContext } from "react";
import type { Dispatch, SetStateAction } from "react";

export type Theme = "light" | "dark";
export interface ThemeContextValue {
    theme: Theme;
    isDark: boolean;
    setTheme: Dispatch<SetStateAction<Theme>>;
    toggleTheme: () => void;
}
export const ThemeContext = createContext<ThemeContextValue | null>(null);