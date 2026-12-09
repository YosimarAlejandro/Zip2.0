import { createContext, useContext, useEffect, useState } from "react";

export type ThemeMode = "system" | "light" | "dark";

interface ThemeContextProps {
    darkMode: boolean;
    themeMode: ThemeMode;
    toggleTheme: () => void;
    setThemeMode: (mode: ThemeMode) => void;
}

const ThemeContext = createContext<ThemeContextProps | undefined>(undefined);

function getSystemPrefersDark(): boolean {
    return (
        typeof window !== "undefined" &&
        window.matchMedia("(prefers-color-scheme: dark)").matches
    );
}

function readInitialMode(): ThemeMode {
    const saved = localStorage.getItem("theme");
    if (saved === "dark" || saved === "light" || saved === "system") {
        return saved;
    }
    return "light";
}

export function ThemeProvider({ children }: { children: React.ReactNode }) {
    const [themeMode, setThemeModeState] = useState<ThemeMode>(readInitialMode);
    const [systemDark, setSystemDark] = useState<boolean>(getSystemPrefersDark);

    const darkMode =
        themeMode === "system" ? systemDark : themeMode === "dark";

    useEffect(() => {
        const media = window.matchMedia("(prefers-color-scheme: dark)");
        const onChange = (e: MediaQueryListEvent) => setSystemDark(e.matches);
        media.addEventListener("change", onChange);
        return () => media.removeEventListener("change", onChange);
    }, []);

    useEffect(() => {
        if (darkMode) {
            document.documentElement.classList.add("dark");
        } else {
            document.documentElement.classList.remove("dark");
        }
    }, [darkMode]);

    const setThemeMode = (mode: ThemeMode) => {
        setThemeModeState(mode);
        localStorage.setItem("theme", mode);
    };

    const toggleTheme = () => {
        const nextMode: ThemeMode = darkMode ? "light" : "dark";
        setThemeMode(nextMode);
    };

    return (
        <ThemeContext.Provider
            value={{ darkMode, themeMode, toggleTheme, setThemeMode }}
        >
            {children}
        </ThemeContext.Provider>
    );
}

// eslint-disable-next-line react-refresh/only-export-components
export function useTheme() {
    const context = useContext(ThemeContext);

    if (!context) {
        throw new Error("useTheme debe estar dentro de ThemeProvider");
    }

    return context;
}
