import type { ReactNode } from 'react';
import { StyleSheet, Text, View } from 'react-native';
import { useTheme } from '@/theme/useTheme';

interface Props {
  title: string;
  subtitle?: string;
  right?: ReactNode;
}

export function Header({ title, subtitle, right }: Props) {
  const { colors, spacing } = useTheme();

  return (
    <View
      style={[styles.row, { paddingVertical: spacing.sm, gap: spacing.md }]}
    >
      <View style={styles.texts}>
        <Text style={[styles.title, { color: colors.text }]}>{title}</Text>
        {subtitle !== undefined && (
          <Text style={{ color: colors.textMuted }}>{subtitle}</Text>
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
