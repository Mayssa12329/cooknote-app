/**
 * Palettes de couleurs de l'application (thème clair et thème sombre).
 * Les contrastes texte/fond sont volontairement élevés pour la lisibilité.
 */

export interface Colors {
  background: string;
  surface: string;
  card: string;
  text: string;
  textMuted: string;
  textInverse: string;
  primary: string;
  primaryContrast: string;
  border: string;
  danger: string;
  success: string;
  star: string;
  overlay: string;
}

export const lightColors: Colors = {
  background: '#FFFFFF',
  surface: '#F5F5F5',
  card: '#FFFFFF',
  text: '#1F1F1F',
  textMuted: '#6B6B6B',
  textInverse: '#FFFFFF',
  primary: '#E8590C',
  primaryContrast: '#FFFFFF',
  border: '#E0E0E0',
  danger: '#DC2626',
  success: '#16A34A',
  star: '#F5A623',
  overlay: 'rgba(0, 0, 0, 0.5)',
};

export const darkColors: Colors = {
  background: '#111214',
  surface: '#1B1D21',
  card: '#1F2226',
  text: '#F3F4F6',
  textMuted: '#9CA3AF',
  textInverse: '#111214',
  primary: '#FB923C',
  primaryContrast: '#1A1D1F',
  border: '#2A2E34',
  danger: '#F87171',
  success: '#4ADE80',
  star: '#FBBF24',
  overlay: 'rgba(0, 0, 0, 0.6)',
};
