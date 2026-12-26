import { StyleSheet, Text, View } from 'react-native';
import { useTheme } from '@/theme/useTheme';

interface Props {
  label: string;
}

export function Badge({ label }: Props) {
  const { colors, spacing, radius } = useTheme();

  return (
    <View
      style={[
        styles.badge,
        {
          backgroundColor: colors.surface,
          borderRadius: radius.pill,
          paddingHorizontal: spacing.sm,
          paddingVertical: spacing.xs,
        },
      ]}
    >
      <Text style={[styles.label, { color: colors.textMuted }]}>{label}</Text>
    </View>
  );
}

const styles = StyleSheet.create({
  badge: { alignSelf: 'flex-start' },
  label: { fontSize: 12 },
});
