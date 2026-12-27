import { useCallback } from 'react';
import { ActivityIndicator, StyleSheet, View } from 'react-native';

import { EmptyState } from '@/components/molecules/EmptyState';
import { ErrorState } from '@/components/molecules/ErrorState';
import { RecipeList } from '@/components/organisms/RecipeList';
import { useAsync } from '@/hooks/useAsync';
import { useTheme } from '@/hooks/useTheme';
import type { DiscoverScreenProps } from '@/navigation/types';
import { useAuthStore } from '@/store/useAuthStore';
import { useFavoriteIds } from '@/store/useFavoritesStore';
import { useRecipesStore } from '@/store/useRecipesStore';

export function CategoryScreen({ navigation, route }: DiscoverScreenProps<'Category'>) {
  const { category } = route.params;
  const { theme } = useTheme();
  const userId = useAuthStore(state => state.currentUser?.id ?? '');
  const favoriteIds = useFavoriteIds(userId);
  const fetchByCategory = useRecipesStore(state => state.fetchByCategory);

  const task = useCallback(() => fetchByCategory(category), [fetchByCategory, category]);
  const { data, loading, error, retry } = useAsync(task);

  const openRecipe = useCallback(
    (recipeId: string) => navigation.navigate('RecipeDetail', { recipeId }),
    [navigation],
  );

  if (loading) {
    return (
      <View style={styles.center}>
        <ActivityIndicator color={theme.colors.primary} />
      </View>
    );
  }
  if (error !== null) {
    return <ErrorState message={error} onRetry={retry} />;
  }
  return (
    <RecipeList
      recipes={data ?? []}
      favoriteIds={favoriteIds}
      onPressRecipe={openRecipe}
      emptyComponent={<EmptyState title="Aucune recette dans cette catégorie" />}
    />
  );
}

const styles = StyleSheet.create({
  center: { flex: 1, justifyContent: 'center' },
});
