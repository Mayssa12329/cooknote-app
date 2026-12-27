/**
 * Organisme RecipeList : liste virtualisée de recettes (FlatList) avec en-tête
 * optionnel et état vide illustré. Réutilisée par Découvrir, Mes recettes…
 */
import React, { useCallback, type ReactElement } from 'react';
import { FlatList, StyleSheet } from 'react-native';
import type { ListRenderItem } from 'react-native';

import { EmptyState, RecipeCard } from '@/components/molecules';
import { useTheme } from '@/hooks/useTheme';
import type { Recipe } from '@/types';

export interface RecipeListProps {
  recipes: Recipe[];
  onPressRecipe: (recipeId: string) => void;
  /** En-tête affiché avant les éléments (barre de recherche, filtres…). */
  header?: ReactElement;
  emptyMessage?: string;
}

export function RecipeList({
  recipes,
  onPressRecipe,
  header,
  emptyMessage = 'Aucune recette.',
}: RecipeListProps) {
  const { theme } = useTheme();

  const renderItem = useCallback<ListRenderItem<Recipe>>(
    ({ item }) => (
      <RecipeCard recipe={item} onPress={() => onPressRecipe(item.id)} />
    ),
    [onPressRecipe],
  );

  return (
    <FlatList
      data={recipes}
      keyExtractor={recipe => recipe.id}
      renderItem={renderItem}
      ListHeaderComponent={header}
      ListEmptyComponent={<EmptyState title={emptyMessage} />}
      contentContainerStyle={[
        styles.content,
        { gap: theme.spacing.md, padding: theme.spacing.lg },
      ]}
      keyboardShouldPersistTaps="handled"
    />
  );
}

const styles = StyleSheet.create({
  content: { flexGrow: 1 },
});
