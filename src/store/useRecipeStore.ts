/**
 * Store Zustand léger pour lire le catalogue via `recipeRepository`
 * (utilisé par le Carnet et le Scan QR).
 */
import { create } from 'zustand';

import * as recipeRepository from '@/repositories/recipeRepository';
import type { Recipe } from '@/types';

interface RecipeState {
  catalogue: Recipe[];
  loadCatalogue: () => Promise<void>;
  getRecipeById: (recipeId: string) => Recipe | null;
  fetchRecipeById: (recipeId: string) => Promise<Recipe>;
}

export const useRecipeStore = create<RecipeState>()((set, get) => ({
  catalogue: [],

  loadCatalogue: async () => {
    try {
      const items = await recipeRepository.getAll();
      set({ catalogue: items });
    } catch {
      // Ignoré ici : les écrans Carnet/Scan gèrent leur propre erreur si besoin.
    }
  },

  getRecipeById: recipeId =>
    get().catalogue.find(recipe => recipe.id === recipeId) ?? null,

  fetchRecipeById: recipeId => recipeRepository.getById(recipeId),
}));
