import { Pressable, StyleSheet, Text, View } from 'react-native';
import { useTheme } from '@/theme/useTheme';

interface Props {
  rating: number;
  onChange?: (rating: number) => void; // absent : lecture seule
  size?: number;
}

const STARS = [1, 2, 3, 4, 5];

export function RatingStars({ rating, onChange, size = 24 }: Props) {
  const { colors, spacing } = useTheme();

  return (
    <View style={[styles.row, { gap: spacing.xs }]}>
      {STARS.map(star => (
        <Pressable
          key={star}
          disabled={!onChange}
          onPress={() => onChange?.(star)}
          accessibilityLabel={`${star} sur 5`}
        >
          <Text style={{ fontSize: size, color: colors.star }}>
            {star <= rating ? '★' : '☆'}
          </Text>
        </Pressable>
      ))}
    </View>
  );
}

const styles = StyleSheet.create({
  row: { flexDirection: 'row' },
});
