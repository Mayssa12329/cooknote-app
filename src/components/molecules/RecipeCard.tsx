/**
 * Molécule RecipeCard : carte compacte d'une recette pour les listes
 * (Découvrir, Mes recettes). Le visuel est un substitut coloré tant qu'aucune
 * photo n'est disponible : aucune image distante n'est chargée (application
 * 100 % hors ligne).
 */
import React from 'react';
import { Pressable, StyleSheet, View } from 'react-native';

import { Icon, Text } from '@/components/atoms';
import { useTheme } from '@/hooks/useTheme';
import { CATEGORY_LABELS, DIFFICULTY_LABELS, type Recipe } from '@/types';

export interface RecipeCardProps {
  recipe: Recipe;
  /** Affiche un cœur lorsque la recette est en favori. */
  favorite?: boolean;
  onPress: () => void;
}

export function RecipeCard({
  recipe,
  favorite = false,
  onPress,
}: RecipeCardProps) {
  const { theme } = useTheme();

  return (
    <Pressable
      accessibilityRole="button"
      onPress={onPress}
      style={({ pressed }) => [
        styles.card,
        {
          backgroundColor: theme.colors.card,
          borderColor: theme.colors.border,
          borderRadius: theme.radii.md,
          opacity: pressed ? 0.9 : 1,
        },
      ]}
    >
      <View
        style={[
          styles.thumbnail,
          {
            backgroundColor: theme.colors.surface,
            borderRadius: theme.radii.sm,
          },
        ]}
      >
        <Icon name="restaurant-outline" size={26} color={theme.colors.primary} />
      </View>

      <View style={styles.body}>
        <Text variant="subtitle" numberOfLines={1}>
          {recipe.title}
        </Text>
        <Text variant="caption" muted numberOfLines={1} style={styles.meta}>
          {CATEGORY_LABELS[recipe.category]} ·{' '}
          {DIFFICULTY_LABELS[recipe.difficulty]} · {recipe.durationMin} min
        </Text>
      </View>

      {favorite ? (
        <Icon name="heart" size={20} color={theme.colors.primary} />
      ) : null}
    </Pressable>
  );
}

const styles = StyleSheet.create({
  card: {
    alignItems: 'center',
    borderWidth: 1,
    flexDirection: 'row',
    gap: 12,
    padding: 12,
  },
  thumbnail: {
    alignItems: 'center',
    height: 48,
    justifyContent: 'center',
    width: 48,
  },
  body: {
    flex: 1,
  },
  meta: {
    marginTop: 2,
  },
});
