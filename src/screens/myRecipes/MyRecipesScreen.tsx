/**
 * Écran Mes recettes (F6) : segments Favoris / Créées par moi,
 * modification et suppression confirmée (Alert).
 */
import React, { useMemo, useState } from 'react';
import { Alert, Pressable, StyleSheet, View } from 'react-native';

import { Button, Chip, Icon, Text } from '@/components/atoms';
import { EmptyState, RecipeCard } from '@/components/molecules';
import { AppLayout } from '@/components/templates';
import { useTheme } from '@/hooks/useTheme';
import { ProfileButton } from '@/navigation/ProfileButton';
import type { MyRecipesScreenProps } from '@/navigation/types';
import { useAuthStore } from '@/store/useAuthStore';
import { useFavoriteIds } from '@/store/useFavoritesStore';
import { useRecipesStore, useUserRecipes } from '@/store/useRecipesStore';
import type { Recipe } from '@/types';

type Segment = 'favorites' | 'created';

export function MyRecipesScreen({
  navigation,
}: MyRecipesScreenProps<'MyRecipesList'>) {
  const { theme } = useTheme();
  const userId = useAuthStore(state => state.currentUser?.id ?? '');
  const catalogue = useRecipesStore(state => state.catalogue);
  const deleteUserRecipe = useRecipesStore(state => state.deleteUserRecipe);
  const userRecipes = useUserRecipes(userId);
  const favoriteIds = useFavoriteIds(userId);

  const [segment, setSegment] = useState<Segment>('favorites');

  const favoriteRecipes = useMemo(() => {
    const all = [...userRecipes, ...catalogue];
    return favoriteIds
      .map(id => all.find(recipe => recipe.id === id))
      .filter((recipe): recipe is Recipe => recipe !== undefined);
  }, [catalogue, favoriteIds, userRecipes]);

  const openRecipe = (recipeId: string) =>
    navigation.navigate('RecipeDetail', { recipeId });

  const confirmDelete = (recipe: Recipe) => {
    Alert.alert(
      'Supprimer la recette',
      `Supprimer définitivement « ${recipe.title} » ?`,
      [
        { text: 'Annuler', style: 'cancel' },
        {
          text: 'Supprimer',
          style: 'destructive',
          onPress: () => deleteUserRecipe(userId, recipe.id),
        },
      ],
    );
  };

  return (
    <AppLayout title="Mes recettes" headerRight={<ProfileButton />} scroll>
      <View style={styles.segments}>
        <Chip
          label={`Favoris (${favoriteRecipes.length})`}
          selected={segment === 'favorites'}
          onPress={() => setSegment('favorites')}
        />
        <Chip
          label={`Créées par moi (${userRecipes.length})`}
          selected={segment === 'created'}
          onPress={() => setSegment('created')}
        />
      </View>

      <Button
        label="Créer une recette"
        variant="secondary"
        onPress={() => navigation.navigate('RecipeForm')}
      />

      {segment === 'favorites' ? (
        favoriteRecipes.length === 0 ? (
          <EmptyState
            icon="heart-outline"
            title="Aucun favori"
            description="Touchez le cœur d'une recette pour la retrouver ici."
          />
        ) : (
          <View style={styles.list}>
            {favoriteRecipes.map(recipe => (
              <RecipeCard
                key={recipe.id}
                recipe={recipe}
                favorite
                onPress={openRecipe}
              />
            ))}
          </View>
        )
      ) : userRecipes.length === 0 ? (
        <EmptyState
          icon="create-outline"
          title="Aucune recette créée"
          description="Ajoutez vos propres recettes avec le bouton ci-dessus."
        />
      ) : (
        <View style={styles.list}>
          {userRecipes.map(recipe => (
            <View key={recipe.id} style={styles.createdItem}>
              <RecipeCard
                recipe={recipe}
                favorite={favoriteIds.includes(recipe.id)}
                onPress={openRecipe}
              />
              <View style={styles.itemActions}>
                <Pressable
                  onPress={() =>
                    navigation.navigate('RecipeForm', { recipeId: recipe.id })
                  }
                  style={styles.actionBtn}
                >
                  <Icon
                    name="create-outline"
                    size={16}
                    color={theme.colors.primary}
                  />
                  <Text variant="caption" color={theme.colors.primary}>
                    Modifier
                  </Text>
                </Pressable>
                <Pressable
                  onPress={() => confirmDelete(recipe)}
                  style={styles.actionBtn}
                >
                  <Icon
                    name="trash-outline"
                    size={16}
                    color={theme.colors.danger}
                  />
                  <Text variant="caption" color={theme.colors.danger}>
                    Supprimer
                  </Text>
                </Pressable>
              </View>
            </View>
          ))}
        </View>
      )}
    </AppLayout>
  );
}

const styles = StyleSheet.create({
  segments: {
    flexDirection: 'row',
    gap: 8,
    marginBottom: 12,
  },
  list: {
    gap: 12,
    marginTop: 12,
  },
  createdItem: {
    gap: 6,
  },
  itemActions: {
    flexDirection: 'row',
    justifyContent: 'flex-end',
    gap: 16,
    paddingHorizontal: 4,
  },
  actionBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
    paddingVertical: 4,
  },
});
