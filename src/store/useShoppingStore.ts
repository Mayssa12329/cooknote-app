/**
 * Store Zustand de la liste de courses (D5).
 *
 * On ajoute les ingrédients d'une recette, on coche / décoche un article, on
 * supprime les articles cochés ou on vide toute la liste. Le compteur
 * « x / y articles achetés » est une valeur dérivée exposée par le hook
 * `useShoppingProgress` (sélecteur + `useShallow`).
 *
 * Les articles sont cloisonnés par utilisateur (D7) et persistés dans MMKV :
 * deux comptes sur le même téléphone ne partagent jamais leur liste.
 *
 * Les écrans n'accèdent jamais à MMKV : ils consomment ce store
 * (architecture écran ➜ store ➜ persist/MMKV).
 */
import { create } from 'zustand';
import { createJSONStorage, persist } from 'zustand/middleware';
import { useShallow } from 'zustand/shallow';

import { zustandStorage } from '@/store/storage';
import type { Recipe, ShoppingItem } from '@/types';
import { scaleQuantity } from '@/utils/scaleQuantity';

interface ShoppingState {
  /** Articles de courses, par identifiant d'utilisateur. */
  itemsByUser: Record<string, ShoppingItem[]>;

  /** Ajoute les ingrédients d'une recette à la liste de courses. */
  addFromRecipe: (userId: string, recipe: Recipe, servings?: number) => void;
  /** Coche ou décoche un article. */
  toggleItem: (userId: string, itemId: string) => void;
  /** Supprime un article. */
  removeItem: (userId: string, itemId: string) => void;
  /** Supprime tous les articles cochés. */
  removeChecked: (userId: string) => void;
  /** Vide entièrement la liste de courses. */
  clearAll: (userId: string) => void;
}

/** Tableau vide partagé : évite de recréer une référence à chaque rendu. */
const EMPTY_ITEMS: ShoppingItem[] = [];

/** Identifiant unique local (suffisant pour une application hors ligne). */
function createId(): string {
  return `s_${Date.now().toString(36)}_${Math.random().toString(36).slice(2, 8)}`;
}

export const useShoppingStore = create<ShoppingState>()(
  persist(
    (set, get) => ({
      itemsByUser: {},

      addFromRecipe: (userId, recipe, servings = recipe.servings) => {
        const current = get().itemsByUser[userId] ?? [];
        const added: ShoppingItem[] = recipe.ingredients.map(ingredient => ({
          id: createId(),
          recipeId: recipe.id,
          recipeTitle: recipe.title,
          name: ingredient.name,
          quantity: scaleQuantity(ingredient.quantity, recipe.servings, servings),
          unit: ingredient.unit,
          checked: false,
        }));
        set(state => ({
          itemsByUser: {
            ...state.itemsByUser,
            [userId]: [...current, ...added],
          },
        }));
      },

      toggleItem: (userId, itemId) => {
        const current = get().itemsByUser[userId] ?? [];
        set(state => ({
          itemsByUser: {
            ...state.itemsByUser,
            [userId]: current.map(item =>
              item.id === itemId ? { ...item, checked: !item.checked } : item,
            ),
          },
        }));
      },

      removeItem: (userId, itemId) => {
        const current = get().itemsByUser[userId] ?? [];
        set(state => ({
          itemsByUser: {
            ...state.itemsByUser,
            [userId]: current.filter(item => item.id !== itemId),
          },
        }));
      },

      removeChecked: (userId) => {
        const current = get().itemsByUser[userId] ?? [];
        set(state => ({
          itemsByUser: {
            ...state.itemsByUser,
            [userId]: current.filter(item => !item.checked),
          },
        }));
      },

      clearAll: (userId) => {
        set(state => ({
          itemsByUser: { ...state.itemsByUser, [userId]: [] },
        }));
      },
    }),
    {
      name: 'cooknote-shopping',
      storage: createJSONStorage(() => zustandStorage),
    },
  ),
);

/** Compteur dérivé « articles achetés / total » pour un utilisateur. */
export interface ShoppingProgress {
  purchased: number;
  total: number;
}

/**
 * Sélecteur dérivé du compteur d'articles achetés.
 * `useShallow` évite un rendu inutile quand les deux valeurs sont inchangées.
 */
export function useShoppingProgress(userId: string): ShoppingProgress {
  return useShoppingStore(
    useShallow(state => {
      const items = state.itemsByUser[userId] ?? EMPTY_ITEMS;
      let purchased = 0;
      for (const item of items) {
        if (item.checked) {
          purchased += 1;
        }
      }
      return { purchased, total: items.length };
    }),
  );
}

/** Sélecteur des articles d'un utilisateur (référence stable si inchangée). */
export function useShoppingItems(userId: string): ShoppingItem[] {
  return useShoppingStore(
    useShallow(state => state.itemsByUser[userId] ?? EMPTY_ITEMS),
  );
}
