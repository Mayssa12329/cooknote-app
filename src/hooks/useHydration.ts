/**
 * Attend la fin de la réhydratation des stores persistés (D8/G2).
 *
 * Tant que ce hook renvoie `false`, l'application garde le bootsplash affiché :
 * on évite ainsi d'afficher brièvement la pile d'authentification alors que
 * l'utilisateur est en réalité déjà connecté (session relue depuis MMKV).
 *
 * MMKV étant synchrone, la réhydratation est en général déjà terminée au
 * premier rendu ; le hook reste néanmoins générique et fonctionne aussi avec
 * un stockage asynchrone.
 */
import { useEffect, useState } from 'react';

import { useAuthStore } from '@/store/useAuthStore';
import { useFavoritesStore } from '@/store/useFavoritesStore';
import { useJournalStore } from '@/store/useJournalStore';
import { useRecipesStore } from '@/store/useRecipesStore';
import { useShoppingStore } from '@/store/useShoppingStore';
import { useThemeStore } from '@/store/useThemeStore';

/** API `persist` (zustand) commune à tous les stores persistés. */
interface PersistedStore {
  persist: {
    hasHydrated: () => boolean;
    onFinishHydration: (listener: () => void) => () => void;
  };
}

const PERSISTED_STORES: PersistedStore[] = [
  useThemeStore,
  useAuthStore,
  useShoppingStore,
  useJournalStore,
  useFavoritesStore,
  useRecipesStore,
];

/** `true` une fois que tous les stores persistés ont fini de se réhydrater. */
export function useHydration(): boolean {
  const [hydrated, setHydrated] = useState(() =>
    PERSISTED_STORES.every(store => store.persist.hasHydrated()),
  );

  useEffect(() => {
    if (hydrated) {
      return;
    }
    const unsubscribers = PERSISTED_STORES.map(store =>
      store.persist.onFinishHydration(() => {
        if (PERSISTED_STORES.every(item => item.persist.hasHydrated())) {
          setHydrated(true);
        }
      }),
    );
    return () => {
      for (const unsubscribe of unsubscribers) {
        unsubscribe();
      }
    };
  }, [hydrated]);

  return hydrated;
}
