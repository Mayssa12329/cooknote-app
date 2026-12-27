/**
 * Hook d'accès direct au thème résolu (`colors`, `spacing`, `radius`, `radii`, `typography`).
 * Compatible avec les composants d'Emna (`useTheme()` -> `Theme`) et le
 * `ThemeContext` persisté dans MMKV.
 */
import { useContext } from 'react';

import { ThemeContext } from './ThemeContext';
import { lightTheme, type Theme } from './index';

export function useTheme(): Theme {
  const context = useContext(ThemeContext);
  return context?.theme ?? lightTheme;
}
