/**
 * Store Zustand du carnet de cuisine (D6).
 *
 * Une entrée correspond à un plat réellement réalisé : recette, photo, date,
 * note (1 à 5) et commentaire. On expose aussi une valeur dérivée, la note
 * moyenne, via le hook `useJournalStats` (sélecteur + `useShallow`).
 *
 * Les entrées sont cloisonnées par utilisateur (D7) et persistées dans MMKV :
 * deux comptes sur le même téléphone ne partagent jamais leur carnet.
 *
 * Les écrans n'accèdent jamais à MMKV : ils consomment ce store
 * (architecture écran ➜ store ➜ persist/MMKV).
 */
import { create } from 'zustand';
import { createJSONStorage, persist } from 'zustand/middleware';
import { useShallow } from 'zustand/shallow';

import { zustandStorage } from '@/store/storage';
import type { JournalEntry, JournalEntryDraft } from '@/types';

interface JournalState {
  /** Entrées du carnet, par identifiant d'utilisateur. */
  entriesByUser: Record<string, JournalEntry[]>;

  /** Enregistre une nouvelle entrée et la renvoie (la plus récente en tête). */
  addEntry: (userId: string, draft: JournalEntryDraft) => JournalEntry;
  /** Supprime une entrée du carnet. */
  removeEntry: (userId: string, entryId: string) => void;
}

/** Tableau vide partagé : évite de recréer une référence à chaque rendu. */
const EMPTY_ENTRIES: JournalEntry[] = [];

/** Identifiant unique local (suffisant pour une application hors ligne). */
function createId(): string {
  return `j_${Date.now().toString(36)}_${Math.random().toString(36).slice(2, 8)}`;
}

export const useJournalStore = create<JournalState>()(
  persist(
    (set, get) => ({
      entriesByUser: {},

      addEntry: (userId, draft) => {
        const entry: JournalEntry = { ...draft, id: createId() };
        const current = get().entriesByUser[userId] ?? [];
        set(state => ({
          entriesByUser: {
            ...state.entriesByUser,
            [userId]: [entry, ...current],
          },
        }));
        return entry;
      },

      removeEntry: (userId, entryId) => {
        const current = get().entriesByUser[userId] ?? [];
        set(state => ({
          entriesByUser: {
            ...state.entriesByUser,
            [userId]: current.filter(entry => entry.id !== entryId),
          },
        }));
      },
    }),
    {
      name: 'cooknote-journal',
      storage: createJSONStorage(() => zustandStorage),
    },
  ),
);

/** Statistiques dérivées du carnet d'un utilisateur. */
export interface JournalStats {
  count: number;
  /** Note moyenne (0 si le carnet est vide), arrondie à une décimale. */
  averageRating: number;
}

/**
 * Sélecteur dérivé (note moyenne) : `useShallow` évite un rendu inutile
 * lorsque les valeurs calculées restent identiques.
 */
export function useJournalStats(userId: string): JournalStats {
  return useJournalStore(
    useShallow(state => {
      const entries = state.entriesByUser[userId] ?? EMPTY_ENTRIES;
      if (entries.length === 0) {
        return { count: 0, averageRating: 0 };
      }
      const total = entries.reduce((sum, entry) => sum + entry.rating, 0);
      return {
        count: entries.length,
        averageRating: Math.round((total / entries.length) * 10) / 10,
      };
    }),
  );
}

/** Sélecteur des entrées d'un utilisateur (référence stable si inchangée). */
export function useJournalEntries(userId: string): JournalEntry[] {
  return useJournalStore(
    useShallow(state => state.entriesByUser[userId] ?? EMPTY_ENTRIES),
  );
}
