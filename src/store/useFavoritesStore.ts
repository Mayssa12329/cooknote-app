/** Favoris par utilisateur (D4), sauvegardés dans MMKV. */
import { create } from 'zustand';
import { createJSONStorage, persist } from 'zustand/middleware';
import { useShallow } from 'zustand/shallow';

import { zustandStorage } from '@/store/storage';

interface FavoritesState {
  idsByUser: Record<string, string[]>;
  toggleFavorite: (userId: string, recipeId: string) => void;
}

const NO_IDS: string[] = [];

export const useFavoritesStore = create<FavoritesState>()(
  persist(
    set => ({
      idsByUser: {},

      toggleFavorite: (userId, recipeId) => {
        set(state => {
          const current = state.idsByUser[userId] ?? NO_IDS;
          const next = current.includes(recipeId)
            ? current.filter(id => id !== recipeId)
            : [...current, recipeId];
          return { idsByUser: { ...state.idsByUser, [userId]: next } };
        });
      },
    }),
    {
      name: 'cooknote-favorites',
      storage: createJSONStorage(() => zustandStorage),
    },
  ),
);

export function useFavoriteIds(userId: string): string[] {
  return useFavoritesStore(useShallow(state => state.idsByUser[userId] ?? NO_IDS));
}

export function useIsFavorite(userId: string, recipeId: string): boolean {
  return useFavoritesStore(state => (state.idsByUser[userId] ?? NO_IDS).includes(recipeId));
}
