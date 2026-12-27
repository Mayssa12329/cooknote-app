/**
 * Contexte du thème (Context API).
 * Le composant `ThemeProvider` lit le mode depuis `useThemeStore` et met à
 * disposition le thème résolu (`theme`) ainsi que les actions de bascule.
 */
import React, { createContext, useMemo } from 'react';

import { useThemeStore } from '@/store/useThemeStore';
import { themes, type Theme, type ThemeMode } from './index';

export interface ThemeContextValue {
  theme: Theme;
  setMode: (mode: ThemeMode) => void;
  toggleTheme: () => void;
}

export const ThemeContext = createContext<ThemeContextValue | undefined>(
  undefined,
);

interface ThemeProviderProps {
  children: React.ReactNode;
}

export function ThemeProvider({ children }: ThemeProviderProps) {
  const mode = useThemeStore(state => state.mode);
  const setMode = useThemeStore(state => state.setMode);
  const toggle = useThemeStore(state => state.toggle);

  const value = useMemo<ThemeContextValue>(
    () => ({ theme: themes[mode], setMode, toggleTheme: toggle }),
    [mode, setMode, toggle],
  );

  return (
    <ThemeContext.Provider value={value}>{children}</ThemeContext.Provider>
  );
}
