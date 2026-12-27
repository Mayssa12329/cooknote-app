/**
 * Store Zustand des favoris, cloisonné par utilisateur (D4, D7).
 */
import { create } from 'zustand';
import { createJSONStorage, persist } from 'zustand/middleware';
import { useShallow } from 'zustand/shallow';

import { zustandStorage } from '@/store/storage';

interface FavoritesState {
  favoritesByUser: Record<string, string[]>;
  toggleFavorite: (userId: string, recipeId: string) => void;
  removeFavorite: (userId: string, recipeId: string) => void;
  clearUserFavorites: (userId: string) => void;
}

const EMPTY_IDS: string[] = [];

export const useFavoritesStore = create<FavoritesState>()(
  persist(
    (set, get) => ({
      favoritesByUser: {},

      toggleFavorite: (userId, recipeId) => {
        const current = get().favoritesByUser[userId] ?? [];
        const next = current.includes(recipeId)
          ? current.filter(id => id !== recipeId)
          : [...current, recipeId];
        set(state => ({
          favoritesByUser: { ...state.favoritesByUser, [userId]: next },
        }));
      },

      removeFavorite: (userId, recipeId) => {
        const current = get().favoritesByUser[userId] ?? [];
        set(state => ({
          favoritesByUser: {
            ...state.favoritesByUser,
            [userId]: current.filter(id => id !== recipeId),
          },
        }));
      },

      clearUserFavorites: (userId) => {
        set(state => {
          const next = { ...state.favoritesByUser };
          delete next[userId];
          return { favoritesByUser: next };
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
  return useFavoritesStore(
    useShallow(state => state.favoritesByUser[userId] ?? EMPTY_IDS),
  );
}
