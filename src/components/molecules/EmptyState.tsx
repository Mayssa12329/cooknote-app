/**
 * Molécule EmptyState : message d'état vide illustré par une icône, affiché
 * quand une liste ne contient rien (aucun résultat, aucun favori, etc.).
 */
import React from 'react';
import { StyleSheet, View } from 'react-native';

import { Icon, Text, type IconName } from '@/components/atoms';
import { useTheme } from '@/hooks/useTheme';

export interface EmptyStateProps {
  icon?: IconName;
  title: string;
  description?: string;
}

export function EmptyState({
  icon = 'sparkles-outline',
  title,
  description,
}: EmptyStateProps) {
  const { theme } = useTheme();

  return (
    <View style={styles.container}>
      <Icon name={icon} size={40} color={theme.colors.textMuted} />
      <Text variant="subtitle" center style={styles.title}>
        {title}
      </Text>
      {description ? (
        <Text variant="caption" muted center>
          {description}
        </Text>
      ) : null}
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    alignItems: 'center',
    justifyContent: 'center',
    paddingHorizontal: 24,
    paddingVertical: 48,
  },
  title: {
    marginBottom: 4,
    marginTop: 12,
  },
});
