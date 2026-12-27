/**
 * Store Zustand des recettes : catalogue asynchrone (via `recipeRepository`)
 * et recettes personnelles (CRUD) cloisonnées par utilisateur (D3, D7).
 */
import { create } from 'zustand';
import { createJSONStorage, persist } from 'zustand/middleware';
import { useShallow } from 'zustand/shallow';

import * as recipeRepository from '@/repositories/recipeRepository';
import { zustandStorage } from '@/store/storage';
import type { Recipe, RequestStatus } from '@/types';

export type RecipeFormValues = Omit<Recipe, 'id'>;

interface RecipesState {
  catalogue: Recipe[];
  status: RequestStatus;
  error: string | null;
  userRecipesByUser: Record<string, Recipe[]>;

  loadCatalogue: () => Promise<void>;
  retry: () => Promise<void>;
  getRecipeById: (userId: string, recipeId: string) => Recipe | null;
  fetchRecipeById: (userId: string, recipeId: string) => Promise<Recipe>;
  addUserRecipe: (userId: string, draft: RecipeFormValues) => Recipe;
  updateUserRecipe: (
    userId: string,
    recipeId: string,
    patch: Partial<RecipeFormValues>,
  ) => void;
  deleteUserRecipe: (userId: string, recipeId: string) => void;
}

const EMPTY_RECIPES: Recipe[] = [];

function createId(): string {
  return `u_${Date.now().toString(36)}_${Math.random().toString(36).slice(2, 8)}`;
}

export const useRecipesStore = create<RecipesState>()(
  persist(
    (set, get) => ({
      catalogue: [],
      status: 'idle',
      error: null,
      userRecipesByUser: {},

      loadCatalogue: async () => {
        set({ status: 'loading', error: null });
        try {
          const items = await recipeRepository.getAll();
          set({ catalogue: items, status: 'success', error: null });
        } catch (err) {
          const message =
            err instanceof Error
              ? err.message
              : 'Impossible de charger le catalogue.';
          set({ status: 'error', error: message });
        }
      },

      retry: async () => {
        await get().loadCatalogue();
      },

      getRecipeById: (userId, recipeId) => {
        const state = get();
        const owned = state.userRecipesByUser[userId] ?? [];
        return (
          owned.find(recipe => recipe.id === recipeId) ??
          state.catalogue.find(recipe => recipe.id === recipeId) ??
          null
        );
      },

      fetchRecipeById: async (userId, recipeId) => {
        const owned = get().userRecipesByUser[userId] ?? [];
        const local = owned.find(recipe => recipe.id === recipeId);
        if (local !== undefined) {
          return local;
        }
        return recipeRepository.getById(recipeId);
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

      updateUserRecipe: (userId, recipeId, patch) => {
        const current = get().userRecipesByUser[userId] ?? [];
        set(state => ({
          userRecipesByUser: {
            ...state.userRecipesByUser,
            [userId]: current.map(recipe =>
              recipe.id === recipeId ? { ...recipe, ...patch } : recipe,
            ),
          },
        }));
      },

      deleteUserRecipe: (userId, recipeId) => {
        const current = get().userRecipesByUser[userId] ?? [];
        set(state => ({
          userRecipesByUser: {
            ...state.userRecipesByUser,
            [userId]: current.filter(recipe => recipe.id !== recipeId),
          },
        }));
      },
    }),
    {
      name: 'cooknote-recipes',
      storage: createJSONStorage(() => zustandStorage),
      partialize: state => ({
        userRecipesByUser: state.userRecipesByUser,
      }),
    },
  ),
);

export function useUserRecipes(userId: string): Recipe[] {
  return useRecipesStore(
    useShallow(state => state.userRecipesByUser[userId] ?? EMPTY_RECIPES),
  );
}
