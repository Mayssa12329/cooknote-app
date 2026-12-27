import { useCallback, useEffect, useMemo, useState } from 'react';
import { ActivityIndicator, Alert, FlatList, StyleSheet, View } from 'react-native';

import { Button, Chip } from '@/components/atoms';
import { EmptyState } from '@/components/molecules/EmptyState';
import { ErrorState } from '@/components/molecules/ErrorState';
import { RecipeCard } from '@/components/molecules/RecipeCard';
import { useTheme } from '@/hooks/useTheme';
import type { MyRecipesScreenProps } from '@/navigation/types';
import { useAuthStore } from '@/store/useAuthStore';
import { useFavoriteIds, useFavoritesStore } from '@/store/useFavoritesStore';
import { useRecipesStore, useUserRecipes } from '@/store/useRecipesStore';
import type { Recipe } from '@/types/recipe';

type Segment = 'favorites' | 'mine';

export function MyRecipesScreen({ navigation }: MyRecipesScreenProps<'MyRecipesList'>) {
  const { theme } = useTheme();
  const [segment, setSegment] = useState<Segment>('favorites');
  const userId = useAuthStore(state => state.currentUser?.id ?? '');
  const favoriteIds = useFavoriteIds(userId);
  const toggleFavorite = useFavoritesStore(state => state.toggleFavorite);
  const userRecipes = useUserRecipes(userId);
  const catalogue = useRecipesStore(state => state.catalogue);
  const status = useRecipesStore(state => state.status);
  const error = useRecipesStore(state => state.error);
  const loadCatalogue = useRecipesStore(state => state.loadCatalogue);
  const deleteRecipe = useRecipesStore(state => state.deleteRecipe);

  useEffect(() => {
    loadCatalogue();
  }, [loadCatalogue]);

  const favorites = useMemo(
    () => [...catalogue, ...userRecipes].filter(recipe => favoriteIds.includes(recipe.id)),
    [catalogue, userRecipes, favoriteIds],
  );

  const openRecipe = useCallback(
    (recipeId: string) => navigation.navigate('RecipeDetail', { recipeId }),
    [navigation],
  );

  const confirmDelete = (recipe: Recipe) => {
    Alert.alert('Supprimer la recette', `Supprimer « ${recipe.title} » ?`, [
      { text: 'Annuler', style: 'cancel' },
      {
        text: 'Supprimer',
        style: 'destructive',
        onPress: () => {
          deleteRecipe(userId, recipe.id);
          if (favoriteIds.includes(recipe.id)) {
            toggleFavorite(userId, recipe.id);
          }
        },
      },
    ]);
  };

  const emptyContent =
    segment === 'mine' ? (
      <EmptyState title="Vous n'avez pas encore créé de recette" />
    ) : status === 'loading' ? (
      <ActivityIndicator color={theme.colors.primary} />
    ) : status === 'error' ? (
      <ErrorState message={error ?? 'Chargement impossible.'} onRetry={loadCatalogue} />
    ) : (
      <EmptyState title="Aucun favori pour le moment" />
    );

  return (
    <FlatList
      data={segment === 'mine' ? userRecipes : favorites}
      keyExtractor={recipe => recipe.id}
      contentContainerStyle={styles.list}
      ListHeaderComponent={
        <View style={styles.header}>
          <View style={styles.row}>
            <Chip
              label="Favoris"
              selected={segment === 'favorites'}
              onPress={() => setSegment('favorites')}
            />
            <Chip
              label="Créées par moi"
              selected={segment === 'mine'}
              onPress={() => setSegment('mine')}
            />
          </View>
          <Button label="Nouvelle recette" onPress={() => navigation.navigate('RecipeForm')} />
        </View>
      }
      ListEmptyComponent={emptyContent}
      renderItem={({ item }) => (
        <View style={styles.item}>
          <RecipeCard
            recipe={item}
            favorite={favoriteIds.includes(item.id)}
            onPress={openRecipe}
          />
          {segment === 'mine' && (
            <View style={styles.row}>
              <Button
                label="Modifier"
                variant="secondary"
                fullWidth={false}
                onPress={() => navigation.navigate('RecipeForm', { recipeId: item.id })}
              />
              <Button
                label="Supprimer"
                variant="danger"
                fullWidth={false}
                onPress={() => confirmDelete(item)}
              />
            </View>
          )}
        </View>
      )}
    />
  );
}

const styles = StyleSheet.create({
  list: { padding: 16, gap: 12 },
  header: { gap: 12 },
  row: { flexDirection: 'row', gap: 8 },
  item: { gap: 8 },
});
