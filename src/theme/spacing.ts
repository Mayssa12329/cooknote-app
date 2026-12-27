/** Espacements et rayons d'arrondi partagés (alignés sur le thème d'Emna). */

export const spacing = {
  xs: 4,
  sm: 8,
  md: 12,
  lg: 16,
  xl: 24,
} as const;

export const radii = {
  sm: 8,
  md: 12,
  lg: 20,
  pill: 999,
} as const;

export type Spacing = typeof spacing;
export type Radii = typeof radii;
