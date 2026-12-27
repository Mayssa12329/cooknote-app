/** Catalogue et recettes personnelles (D3). */
import { create } from 'zustand';
import { createJSONStorage, persist } from 'zustand/middleware';
import { useShallow } from 'zustand/shallow';

import * as recipeRepository from '@/repositories/recipeRepository';
import { zustandStorage } from '@/store/storage';
import type { RequestStatus } from '@/types';
import type { Category, Recipe, RecipeDraft } from '@/types/recipe';

interface RecipesState {
  catalogue: Recipe[];
  status: RequestStatus;
  error: string | null;
  userRecipesByUser: Record<string, Recipe[]>;
  /** Réglage de développement : 1 requête sur 3 échoue (non sauvegardé). */
  simulateErrors: boolean;
  setSimulateErrors: (enabled: boolean) => void;

  /** Charge le catalogue. Le bouton « Réessayer » rappelle la même action. */
  loadCatalogue: () => Promise<void>;
  /** Accès au repository pour les écrans (ils ne l'appellent jamais directement). */
  fetchById: (recipeId: string) => Promise<Recipe>;
  fetchRandom: () => Promise<Recipe>;
  fetchByCategory: (category: Category) => Promise<Recipe[]>;
  searchRecipes: (text: string) => Promise<Recipe[]>;
  addRecipe: (userId: string, draft: RecipeDraft) => Recipe;
  updateRecipe: (userId: string, recipeId: string, draft: RecipeDraft) => void;
  deleteRecipe: (userId: string, recipeId: string) => void;
}

const NO_RECIPES: Recipe[] = [];

function createId(): string {
  return `u-${Date.now().toString(36)}-${Math.random().toString(36).slice(2, 8)}`;
}

export const useRecipesStore = create<RecipesState>()(
  persist(
    (set, get) => ({
      catalogue: [],
      status: 'idle',
      error: null,
      userRecipesByUser: {},
      simulateErrors: false,

      setSimulateErrors: enabled => {
        recipeRepository.setSimulateErrors(enabled);
        set({ simulateErrors: enabled });
      },

      loadCatalogue: async () => {
        set({ status: 'loading', error: null });
        try {
          const catalogue = await recipeRepository.getAll();
          set({ catalogue, status: 'success' });
        } catch (error) {
          set({
            status: 'error',
            error: error instanceof Error ? error.message : 'Chargement impossible.',
          });
        }
      },

      // Les recettes personnelles d'abord, sinon le catalogue.
      fetchById: recipeId => {
        const own = Object.values(get().userRecipesByUser)
          .flat()
          .find(recipe => recipe.id === recipeId);
        return own ? Promise.resolve(own) : recipeRepository.getById(recipeId);
      },
      fetchRandom: () => recipeRepository.getRandom(),
      fetchByCategory: category => recipeRepository.getByCategory(category),
      searchRecipes: text => recipeRepository.search(text),

      addRecipe: (userId, draft) => {
        const recipe: Recipe = { ...draft, id: createId(), isUserRecipe: true };
        const current = get().userRecipesByUser[userId] ?? NO_RECIPES;
        set(state => ({
          userRecipesByUser: { ...state.userRecipesByUser, [userId]: [...current, recipe] },
        }));
        return recipe;
      },

      updateRecipe: (userId, recipeId, draft) => {
        const current = get().userRecipesByUser[userId] ?? NO_RECIPES;
        const next = current.map(recipe =>
          recipe.id === recipeId ? { ...draft, id: recipeId, isUserRecipe: true } : recipe,
        );
        set(state => ({
          userRecipesByUser: { ...state.userRecipesByUser, [userId]: next },
        }));
      },

      deleteRecipe: (userId, recipeId) => {
        const current = get().userRecipesByUser[userId] ?? NO_RECIPES;
        const next = current.filter(recipe => recipe.id !== recipeId);
        set(state => ({
          userRecipesByUser: { ...state.userRecipesByUser, [userId]: next },
        }));
      },
    }),
    {
      name: 'cooknote-recipes',
      storage: createJSONStorage(() => zustandStorage),
      // Seules les recettes personnelles sont sauvegardées : le catalogue est rechargé.
      partialize: state => ({ userRecipesByUser: state.userRecipesByUser }),
    },
  ),
);

export function useUserRecipes(userId: string): Recipe[] {
  return useRecipesStore(useShallow(state => state.userRecipesByUser[userId] ?? NO_RECIPES));
}
