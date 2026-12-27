/**
 * Atome Icon : icône vectorielle (jeu Ionicons) colorée par le thème.
 *
 * Toutes les icônes de l'application passent par ce composant : les écrans
 * n'importent jamais la librairie directement, ce qui garde une apparence
 * homogène et un point de changement unique.
 */
import Ionicons, {
  type IoniconsIconName,
} from '@react-native-vector-icons/ionicons';
import React from 'react';

import { useTheme } from '@/hooks/useTheme';

/** Nom d'icône valide du jeu Ionicons. */
export type IconName = IoniconsIconName;

export interface IconProps {
  name: IconName;
  /** Taille en pixels. Par défaut 22. */
  size?: number;
  /** Couleur explicite ; par défaut la couleur de texte du thème. */
  color?: string;
}

export function Icon({ name, size = 22, color }: IconProps) {
  const { theme } = useTheme();
  return <Ionicons name={name} size={size} color={color ?? theme.colors.text} />;
}
