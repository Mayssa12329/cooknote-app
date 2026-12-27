/**
 * Organisme Header : en-tête de section (titre + sous-titre optionnel) avec un
 * emplacement libre à droite (action, bouton, icône).
 */
import React, { type ReactNode } from 'react';
import { StyleSheet, View } from 'react-native';

import { Text } from '@/components/atoms';
import { useTheme } from '@/hooks/useTheme';

export interface HeaderProps {
  title: string;
  subtitle?: string;
  right?: ReactNode;
}

export function Header({ title, subtitle, right }: HeaderProps) {
  const { theme } = useTheme();

  return (
    <View
      style={[
        styles.row,
        { gap: theme.spacing.md, paddingVertical: theme.spacing.sm },
      ]}
    >
      <View style={styles.texts}>
        <Text variant="title">{title}</Text>
        {subtitle !== undefined ? (
          <Text variant="caption" muted style={styles.subtitle}>
            {subtitle}
          </Text>
        ) : null}
      </View>
      {right}
    </View>
  );
}

const styles = StyleSheet.create({
  row: { alignItems: 'center', flexDirection: 'row' },
  texts: { flex: 1 },
  subtitle: { marginTop: 2 },
});
