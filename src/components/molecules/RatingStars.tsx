/**
 * Molécule RatingStars : note sur cinq étoiles (Ionicons). Purement
 * présentationnelle : sans `onChange`, l'affichage est en lecture seule.
 */
import React from 'react';
import { Pressable, StyleSheet, View } from 'react-native';

import { Icon } from '@/components/atoms';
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
          hitSlop={theme.spacing.xs}
        >
          <Icon
            name={star <= rating ? 'star' : 'star-outline'}
            size={size}
            color={star <= rating ? theme.colors.primary : theme.colors.border}
          />
        </Pressable>
      ))}
    </View>
  );
}

const styles = StyleSheet.create({
  row: { flexDirection: 'row' },
});
