import { createContext, useState, useEffect, ReactNode, useContext, useCallback } from 'react';
import { Theme, ThemeContextType } from '../types/themes';

const THEME_STORAGE_KEY = 'theme';

function isValidTheme(value: unknown): value is Theme {
    return value === 'light' || value === 'dark';
}

function getInitialTheme(): Theme {
    if (typeof window === 'undefined') {
        return 'dark';
    }
    try {
        const savedTheme = window.localStorage.getItem(THEME_STORAGE_KEY);
        if (isValidTheme(savedTheme)) {
            return savedTheme;
        }
    } catch {
        // Ignore storage access errors
    }
    const attrTheme = document.documentElement.getAttribute('data-theme');
    if (isValidTheme(attrTheme)) {
        return attrTheme;
    }
    return 'dark';
}

export const ThemeContext = createContext<ThemeContextType | undefined>(undefined);

export const ThemeProvider = ({ children }: { children: ReactNode }) => {
    const [theme, setThemeState] = useState<Theme>(getInitialTheme);

    // Sync DOM attribute, color-scheme, and mobile theme-color meta tag
    useEffect(() => {
        if (typeof document === 'undefined') return;
        const root = document.documentElement;
        root.setAttribute('data-theme', theme);
        root.style.colorScheme = theme;

        const metaTheme = document.querySelector('meta[name="theme-color"]');
        if (metaTheme) {
            metaTheme.setAttribute('content', theme === 'dark' ? '#272b34' : '#ffffff');
        }
    }, [theme]);

    // Sync across browser tabs
    useEffect(() => {
        if (typeof window === 'undefined') return;
        const handleStorage = (event: StorageEvent) => {
            if (event.key === THEME_STORAGE_KEY && isValidTheme(event.newValue)) {
                setThemeState(event.newValue);
            }
        };
        window.addEventListener('storage', handleStorage);
        return () => window.removeEventListener('storage', handleStorage);
    }, []);

    // Update theme
    const setTheme = useCallback((newTheme: Theme) => {
        setThemeState(newTheme);
        if (typeof window !== 'undefined') {
            try {
                window.localStorage.setItem(THEME_STORAGE_KEY, newTheme);
            } catch {
                // Ignore storage access errors
            }
        }
    }, []);

    // Toggle theme
    const toggleTheme = useCallback(() => {
        setThemeState((prev) => {
            const nextTheme: Theme = prev === 'light' ? 'dark' : 'light';
            if (typeof window !== 'undefined') {
                try {
                    window.localStorage.setItem(THEME_STORAGE_KEY, nextTheme);
                } catch {
                    // Ignore storage access errors
                }
            }
            return nextTheme;
        });
    }, []);

    return (
        <ThemeContext.Provider value={{ theme, toggleTheme, setTheme }}>
            {children}
        </ThemeContext.Provider>
    );
};

export const useTheme = () => {
    const context = useContext(ThemeContext);
    if (!context) {
        throw new Error('useTheme must be used within a ThemeProvider');
    }
    return context;
};