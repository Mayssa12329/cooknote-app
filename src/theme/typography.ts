/** Styles typographiques réutilisables (appliqués sur le composant Text). */
import type { TextStyle } from 'react-native';

export const typography = {
  title: { fontSize: 24, fontWeight: '700', lineHeight: 30 },
  subtitle: { fontSize: 18, fontWeight: '600', lineHeight: 24 },
  body: { fontSize: 15, fontWeight: '400', lineHeight: 22 },
  caption: { fontSize: 13, fontWeight: '400', lineHeight: 18 },
  button: { fontSize: 16, fontWeight: '600', lineHeight: 20 },
} satisfies Record<string, TextStyle>;

export type Typography = typeof typography;

/** Variantes disponibles pour le composant Text. */
export type TextVariant = keyof Typography;
