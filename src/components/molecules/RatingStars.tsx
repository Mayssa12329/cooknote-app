import { Pressable, StyleSheet, Text, View } from 'react-native';
import { useTheme } from '@/hooks/useTheme';

export interface RatingStarsProps {
  rating: number;
  /** Fourni pour rendre la note modifiable ; absent = lecture seule. */
  onChange?: (rating: number) => void;
  size?: number;
}

const STARS = [1, 2, 3, 4, 5];

export function RatingStars({ rating, onChange, size = 24 }: RatingStarsProps) {
  const { theme } = useTheme();

  return (
    <View style={[styles.row, { gap: theme.spacing.xs }]}>
      {STARS.map(star => (
        <Pressable
          key={star}
          disabled={onChange === undefined}
          onPress={() => onChange?.(star)}
          accessibilityRole="button"
          accessibilityLabel={`${star} sur 5`}
        >
          <Text
            style={{
              fontSize: size,
              color:
                star <= rating ? theme.colors.primary : theme.colors.border,
            }}
          >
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
