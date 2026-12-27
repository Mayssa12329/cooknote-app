/**
 * Écran Catégorie (F4) : liste des recettes d'une catégorie via recipeRepository.
 */
import React, { useCallback, useEffect, useState } from 'react';
import { ActivityIndicator, Pressable, StyleSheet, View } from 'react-native';

import { Button, Icon, Text } from '@/components/atoms';
import { EmptyState } from '@/components/molecules';
import { RecipeList } from '@/components/organisms';
import { AppLayout } from '@/components/templates';
import { useTheme } from '@/hooks/useTheme';
import type { DiscoverScreenProps } from '@/navigation/types';
import * as recipeRepository from '@/repositories/recipeRepository';
import { useAuthStore } from '@/store/useAuthStore';
import { useFavoriteIds } from '@/store/useFavoritesStore';
import { CATEGORY_LABELS, type Recipe } from '@/types/recipe';

export function CategoryScreen({
  navigation,
  route,
}: DiscoverScreenProps<'Category'>) {
  const { theme } = useTheme();
  const { category } = route.params;
  const userId = useAuthStore(state => state.currentUser?.id ?? '');
  const favoriteIds = useFavoriteIds(userId);

  const [recipes, setRecipes] = useState<Recipe[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const load = useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      const items = await recipeRepository.getByCategory(category);
      setRecipes(items);
    } catch (err) {
      setError(
        err instanceof Error
          ? err.message
          : 'Impossible de charger la catégorie.',
      );
    } finally {
      setLoading(false);
    }
  }, [category]);

  useEffect(() => {
    load();
  }, [load]);

  const headerLeft = (
    <Pressable
      accessibilityRole="button"
      accessibilityLabel="Retour"
      hitSlop={12}
      onPress={navigation.goBack}
    >
      <Icon name="chevron-back" size={24} color={theme.colors.text} />
    </Pressable>
  );

  return (
    <AppLayout title={CATEGORY_LABELS[category]} headerLeft={headerLeft}>
      {loading ? (
        <View style={styles.center}>
          <ActivityIndicator size="large" color={theme.colors.primary} />
          <Text variant="caption" muted>
            Chargement…
          </Text>
        </View>
      ) : error !== null ? (
        <View style={styles.center}>
          <EmptyState
            icon="alert-circle-outline"
            title="Erreur de chargement"
            description={error}
          />
          <Button label="Réessayer" onPress={load} />
        </View>
      ) : (
        <RecipeList
          recipes={recipes}
          favoriteIds={favoriteIds}
          onPressRecipe={recipeId =>
            navigation.navigate('RecipeDetail', { recipeId })
          }
          emptyComponent={
            <EmptyState
              icon="restaurant-outline"
              title="Aucune recette"
              description="Cette catégorie ne contient pas encore de recette."
            />
          }
        />
      )}
    </AppLayout>
  );
}

const styles = StyleSheet.create({
  center: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    gap: 12,
  },
});
