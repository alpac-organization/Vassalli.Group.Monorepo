import { useEffect, useState } from "react"

export type ThemeValues = 'light' | 'dark';

function getInitialTheme(): ThemeValues {
   if (typeof window === 'undefined') {
      return 'dark';
   }
   try {
      const saved = window.localStorage.getItem('theme');
      if (saved === 'light' || saved === 'dark') {
         return saved;
      }
   } catch {
      // Ignore storage access errors
   }
   const attr = document.documentElement.getAttribute('data-theme');
   if (attr === 'light' || attr === 'dark') {
      return attr;
   }
   return 'dark';
}

export const useTheme = function () {

   const [theme, setTheme] = useState<ThemeValues>(getInitialTheme);

   useEffect(() => {
      const root = document.documentElement;

      let metaTheme = document.querySelector('meta[name="theme-color"]');
      if (!metaTheme) {
         metaTheme = document.createElement('meta');
         metaTheme.setAttribute('name', 'theme-color');
         document.head.appendChild(metaTheme);
      }

      root.setAttribute('data-theme', theme);
      root.style.colorScheme = theme;
      try {
         localStorage.setItem('theme', theme);
      } catch {
         // Ignore storage access errors
      }
      metaTheme.setAttribute('content', theme === 'dark' ? '#272b34' : '#ffffff');
   }, [theme]);

   const toggleTheme = () => {
      setTheme((prev) => (prev === 'light' ? 'dark' : 'light'));
   };

   return { theme, toggleTheme, isDark: theme === 'dark' };
}