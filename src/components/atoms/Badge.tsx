import { StyleSheet, Text, View } from 'react-native';
import { useTheme } from '@/hooks/useTheme';

export interface BadgeProps {
  label: string;
}

export function Badge({ label }: BadgeProps) {
  const { theme } = useTheme();

  return (
    <View
      style={[
        styles.badge,
        {
          backgroundColor: theme.colors.surface,
          borderRadius: theme.radii.pill,
          paddingHorizontal: theme.spacing.sm,
          paddingVertical: theme.spacing.xs,
        },
      ]}
    >
      <Text style={[styles.label, { color: theme.colors.textMuted }]}>
        {label}
      </Text>
    </View>
  );
}

const styles = StyleSheet.create({
  badge: { alignSelf: 'flex-start' },
  label: { fontSize: 12 },
});
