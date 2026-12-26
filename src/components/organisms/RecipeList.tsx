import { useCallback } from 'react';
import type { ReactElement } from 'react';
import { FlatList, StyleSheet, Text } from 'react-native';
import type { ListRenderItem } from 'react-native';
import { RecipeCard } from '@/components/molecules/RecipeCard';
import { useTheme } from '@/theme/useTheme';
import type { Recipe } from '@/types/recipe';

interface Props {
  recipes: Recipe[];
  onPressRecipe: (recipeId: string) => void;
  header?: ReactElement;
  emptyMessage?: string;
}

export function RecipeList({
  recipes,
  onPressRecipe,
  header,
  emptyMessage = 'Aucune recette.',
}: Props) {
  const { colors, spacing } = useTheme();

  const renderItem = useCallback<ListRenderItem<Recipe>>(
    ({ item }) => <RecipeCard recipe={item} onPress={onPressRecipe} />,
    [onPressRecipe],
  );

  return (
    <FlatList
      data={recipes}
      keyExtractor={recipe => recipe.id}
      renderItem={renderItem}
      ListHeaderComponent={header}
      ListEmptyComponent={
        <Text style={[styles.empty, { color: colors.textMuted }]}>
          {emptyMessage}
        </Text>
      }
      contentContainerStyle={{ padding: spacing.lg, gap: spacing.md }}
      keyboardShouldPersistTaps="handled"
    />
  );
}

const styles = StyleSheet.create({
  empty: { textAlign: 'center' },
});
