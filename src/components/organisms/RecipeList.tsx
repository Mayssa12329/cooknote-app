import { useCallback } from 'react';
import type { ReactElement } from 'react';
import { FlatList, StyleSheet, Text } from 'react-native';
import type { ListRenderItem } from 'react-native';
import { RecipeCard } from '@/components/molecules/RecipeCard';
import { useTheme } from '@/theme/useTheme';
import type { Recipe } from '@/types/recipe';

export interface RecipeListProps {
  recipes: Recipe[];
  onPressRecipe: (recipeId: string) => void;
  favoriteIds?: string[];
  header?: ReactElement;
  emptyMessage?: string;
  emptyComponent?: ReactElement;
}

export function RecipeList({
  recipes,
  onPressRecipe,
  favoriteIds = [],
  header,
  emptyMessage = 'Aucune recette.',
  emptyComponent,
}: RecipeListProps) {
  const { colors, spacing } = useTheme();

  const renderItem = useCallback<ListRenderItem<Recipe>>(
    ({ item }) => (
      <RecipeCard
        recipe={item}
        favorite={favoriteIds.includes(item.id)}
        onPress={onPressRecipe}
      />
    ),
    [favoriteIds, onPressRecipe],
  );

  return (
    <FlatList
      data={recipes}
      keyExtractor={recipe => recipe.id}
      renderItem={renderItem}
      ListHeaderComponent={header}
      ListEmptyComponent={
        emptyComponent ?? (
          <Text style={[styles.empty, { color: colors.textMuted }]}>
            {emptyMessage}
          </Text>
        )
      }
      contentContainerStyle={{ padding: spacing.lg, gap: spacing.md }}
      keyboardShouldPersistTaps="handled"
      showsVerticalScrollIndicator={false}
    />
  );
}

const styles = StyleSheet.create({
  empty: { textAlign: 'center' },
});
