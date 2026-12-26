/**
 * Atome Text : applique la typographie et la couleur du thème courant.
 */
import React from 'react';
import {
  StyleSheet,
  Text as RNText,
  type TextProps as RNTextProps,
} from 'react-native';

import { useTheme } from '@/hooks/useTheme';
import type { TextVariant } from '@/theme';

export interface TextProps extends RNTextProps {
  variant?: TextVariant;
  /** Couleur explicite (prioritaire sur `muted`). */
  color?: string;
  muted?: boolean;
  center?: boolean;
}

export function Text({
  variant = 'body',
  color,
  muted = false,
  center = false,
  style,
  ...rest
}: TextProps) {
  const { theme } = useTheme();

  return (
    <RNText
      {...rest}
      style={[
        theme.typography[variant],
        { color: color ?? (muted ? theme.colors.textMuted : theme.colors.text) },
        center ? styles.center : null,
        style,
      ]}
    />
  );
}

const styles = StyleSheet.create({
  center: { textAlign: 'center' },
});
