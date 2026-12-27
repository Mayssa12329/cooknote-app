/**
 * Écran Mes recettes : les favoris de l'utilisateur et les recettes qu'il a
 * créées. Les listes sont dérivées du store (aucun accès direct au stockage).
 */
import type { NativeStackScreenProps } from '@react-navigation/native-stack';
import React, { useMemo } from 'react';
import { StyleSheet, View } from 'react-native';

import { Button, Text } from '@/components/atoms';
import { EmptyState, RecipeCard } from '@/components/molecules';
import { AppLayout } from '@/components/templates';
import { ProfileButton } from '@/navigation/ProfileButton';
import type { MyRecipesStackParamList } from '@/navigation/types';
import { useAuthStore } from '@/store/useAuthStore';
import { useRecipeStore } from '@/store/useRecipeStore';
import type { Recipe } from '@/types';

type Props = NativeStackScreenProps<MyRecipesStackParamList, 'MyRecipes'>;

/** Tableaux vides partagés : évitent de recréer une référence à chaque rendu. */
const EMPTY_IDS: string[] = [];
const EMPTY_RECIPES: Recipe[] = [];

export function MyRecipesScreen({ navigation }: Props) {
  const userId = useAuthStore(state => state.currentUser?.id ?? '');
  const catalogue = useRecipeStore(state => state.catalogue);
  const userRecipesByUser = useRecipeStore(state => state.userRecipesByUser);
  const favoritesByUser = useRecipeStore(state => state.favoritesByUser);

  const userRecipes = userRecipesByUser[userId] ?? EMPTY_RECIPES;
  const favoriteIds = favoritesByUser[userId] ?? EMPTY_IDS;

  const favoriteRecipes = useMemo(() => {
    const all = [...userRecipes, ...catalogue];
    return favoriteIds
      .map(id => all.find(recipe => recipe.id === id))
      .filter((recipe): recipe is Recipe => recipe !== undefined);
  }, [catalogue, favoriteIds, userRecipes]);

  const openRecipe = (recipeId: string) =>
    navigation.navigate('RecipeDetail', { recipeId });

  return (
    <AppLayout title="Mes recettes" headerRight={<ProfileButton />} scroll>
      <Button
        label="Créer une recette"
        variant="secondary"
        onPress={() => navigation.navigate('RecipeForm')}
      />

      <Text variant="subtitle" style={styles.section}>
        Favoris
      </Text>
      {favoriteRecipes.length === 0 ? (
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
              onPress={() => openRecipe(recipe.id)}
            />
          ))}
        </View>
      )}

      <Text variant="subtitle" style={styles.section}>
        Mes créations
      </Text>
      {userRecipes.length === 0 ? (
        <EmptyState
          icon="create-outline"
          title="Aucune recette créée"
          description="Ajoutez vos propres recettes avec le bouton ci-dessus."
        />
      ) : (
        <View style={styles.list}>
          {userRecipes.map(recipe => (
            <RecipeCard
              key={recipe.id}
              recipe={recipe}
              favorite={favoriteIds.includes(recipe.id)}
              onPress={() => openRecipe(recipe.id)}
            />
          ))}
        </View>
      )}
    </AppLayout>
  );
}

const styles = StyleSheet.create({
  section: {
    marginBottom: 12,
    marginTop: 24,
  },
  list: {
    gap: 12,
  },
});
