/**
 * Store Zustand des recettes : catalogue embarqué + données personnelles
 * (favoris et recettes créées par l'utilisateur).
 *
 * Le catalogue est lu une fois auprès de `recipeRepository` (fichier JSON
 * embarqué, validé au chargement). Les favoris et les recettes créées sont
 * cloisonnés par utilisateur (clé = identifiant du compte) et persistés dans
 * MMKV : deux comptes sur le même téléphone ne partagent rien.
 *
 * Les écrans n'accèdent ni au dépôt ni à MMKV : ils consomment ce store
 * (architecture écran ➜ store ➜ (repository | persist/MMKV)).
 */
import { create } from 'zustand';
import { createJSONStorage, persist } from 'zustand/middleware';

import { recipeRepository } from '@/repositories/recipeRepository';
import { zustandStorage } from '@/store/storage';
import type { Recipe, RecipeDraft } from '@/types';

interface RecipeState {
  /** Catalogue embarqué (recettes de base, non modifiables). */
  catalogue: Recipe[];
  /** Identifiants des recettes favorites, par identifiant d'utilisateur. */
  favoritesByUser: Record<string, string[]>;
  /** Recettes créées par l'utilisateur, par identifiant d'utilisateur. */
  userRecipesByUser: Record<string, Recipe[]>;

  /** Recette accessible par l'utilisateur (création ou catalogue), ou `null`. */
  getRecipeById: (userId: string, recipeId: string) => Recipe | null;
  /** Ajoute la recette aux favoris, ou l'en retire si elle y est déjà. */
  toggleFavorite: (userId: string, recipeId: string) => void;
  /** Enregistre une nouvelle recette créée par un utilisateur et la renvoie. */
  addUserRecipe: (userId: string, draft: RecipeDraft) => Recipe;
}

/** Identifiant unique local (suffisant pour une application hors ligne). */
function createId(): string {
  return `u_${Date.now().toString(36)}_${Math.random().toString(36).slice(2, 8)}`;
}

export const useRecipeStore = create<RecipeState>()(
  persist(
    (set, get) => ({
      catalogue: recipeRepository.getAll(),
      favoritesByUser: {},
      userRecipesByUser: {},

      getRecipeById: (userId, recipeId) => {
        const state = get();
        const owned = state.userRecipesByUser[userId] ?? [];
        return (
          owned.find(recipe => recipe.id === recipeId) ??
          state.catalogue.find(recipe => recipe.id === recipeId) ??
          null
        );
      },

      toggleFavorite: (userId, recipeId) => {
        const current = get().favoritesByUser[userId] ?? [];
        const next = current.includes(recipeId)
          ? current.filter(id => id !== recipeId)
          : [...current, recipeId];
        set(state => ({
          favoritesByUser: { ...state.favoritesByUser, [userId]: next },
        }));
      },

      addUserRecipe: (userId, draft) => {
        const recipe: Recipe = { ...draft, id: createId(), isUserRecipe: true };
        const current = get().userRecipesByUser[userId] ?? [];
        set(state => ({
          userRecipesByUser: {
            ...state.userRecipesByUser,
            [userId]: [recipe, ...current],
          },
        }));
        return recipe;
      },
    }),
    {
      name: 'cooknote-recipes',
      storage: createJSONStorage(() => zustandStorage),
      // Le catalogue provient du fichier embarqué : inutile de le persister.
      partialize: state => ({
        favoritesByUser: state.favoritesByUser,
        userRecipesByUser: state.userRecipesByUser,
      }),
    },
  ),
);
