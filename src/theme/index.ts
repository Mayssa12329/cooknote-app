/**
 * Point d'entrée du design system : assemble les jetons (couleurs, espacements,
 * typographie) en un objet `Theme` prêt à être consommé par `useTheme()`.
 */
import { darkColors, lightColors, type Colors } from './colors';
import { radii, spacing, type Radii, type Spacing } from './spacing';
import { typography, type Typography } from './typography';

export * from './colors';
export * from './spacing';
export * from './typography';

export type ThemeMode = 'light' | 'dark';

export interface Theme {
  mode: ThemeMode;
  isDark: boolean;
  colors: Colors;
  spacing: Spacing;
  radii: Radii;
  radius: Radii;
  typography: Typography;
}

export const lightTheme: Theme = {
  mode: 'light',
  isDark: false,
  colors: lightColors,
  spacing,
  radii,
  radius: radii,
  typography,
};

export const darkTheme: Theme = {
  mode: 'dark',
  isDark: true,
  colors: darkColors,
  spacing,
  radii,
  radius: radii,
  typography,
};

/** Thèmes clair et sombre indexés par mode. */
export const themes: Record<ThemeMode, Theme> = {
  light: lightTheme,
  dark: darkTheme,
};
