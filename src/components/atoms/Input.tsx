/**
 * Atome Input : champ de saisie contrôlé avec label, message d'erreur et
 * élément optionnel à droite (ex. bouton afficher/masquer le mot de passe).
 */
import React from 'react';
import {
  StyleSheet,
  TextInput,
  View,
  type StyleProp,
  type TextInputProps,
  type TextStyle,
  type ViewStyle,
} from 'react-native';

import { useTheme } from '@/hooks/useTheme';
import { Text } from './Text';

export interface InputProps extends Omit<TextInputProps, 'style'> {
  label?: string;
  error?: string | null;
  rightAccessory?: React.ReactNode;
  containerStyle?: StyleProp<ViewStyle>;
  /** Style appliqué directement au champ (ex. hauteur d'un champ multiligne). */
  inputStyle?: StyleProp<TextStyle>;
}

export function Input({
  label,
  error,
  rightAccessory,
  containerStyle,
  inputStyle,
  ...rest
}: InputProps) {
  const { theme } = useTheme();

  return (
    <View style={[styles.container, containerStyle]}>
      {label ? (
        <Text variant="caption" muted style={styles.label}>
          {label}
        </Text>
      ) : null}
      <View
        style={[
          styles.field,
          {
            backgroundColor: theme.colors.surface,
            borderColor: error ? theme.colors.danger : theme.colors.border,
            borderRadius: theme.radii.sm,
          },
        ]}
      >
        <TextInput
          {...rest}
          placeholderTextColor={theme.colors.textMuted}
          style={[styles.input, { color: theme.colors.text }, inputStyle]}
        />
        {rightAccessory}
      </View>
      {error ? (
        <Text variant="caption" color={theme.colors.danger} style={styles.helper}>
          {error}
        </Text>
      ) : null}
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    marginBottom: 16,
  },
  label: {
    marginBottom: 6,
  },
  field: {
    alignItems: 'center',
    borderWidth: 1,
    flexDirection: 'row',
    paddingHorizontal: 12,
  },
  input: {
    flex: 1,
    fontSize: 15,
    paddingVertical: 12,
  },
  helper: {
    marginTop: 4,
  },
});
