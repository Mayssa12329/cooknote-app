import type { ReactNode } from 'react';
import { StyleSheet, Text, View } from 'react-native';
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
        { paddingVertical: theme.spacing.sm, gap: theme.spacing.md },
      ]}
    >
      <View style={styles.texts}>
        <Text style={[styles.title, { color: theme.colors.text }]}>{title}</Text>
        {subtitle !== undefined && (
          <Text style={{ color: theme.colors.textMuted }}>{subtitle}</Text>
        )}
      </View>
      {right}
    </View>
  );
}

const styles = StyleSheet.create({
  row: { flexDirection: 'row', alignItems: 'center' },
  texts: { flex: 1 },
  title: { fontSize: 24, fontWeight: '700' },
});
