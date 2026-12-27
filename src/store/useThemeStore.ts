/**
 * Store Zustand du thème (mode clair / sombre).
 * Persisté dans MMKV via l'adaptateur `zustandStorage` : le choix de l'utilisateur
 * est conservé après redémarrage de l'application.
 */
import { create } from 'zustand';
import { createJSONStorage, persist } from 'zustand/middleware';

import { zustandStorage } from '@/store/storage';
import type { ThemeMode } from '@/theme';

interface ThemeState {
  mode: ThemeMode;
  setMode: (mode: ThemeMode) => void;
  toggle: () => void;
}

export const useThemeStore = create<ThemeState>()(
  persist(
    (set, get) => ({
      mode: 'light',
      setMode: mode => set({ mode }),
      toggle: () => set({ mode: get().mode === 'dark' ? 'light' : 'dark' }),
    }),
    {
      name: 'cooknote-theme',
      storage: createJSONStorage(() => zustandStorage),
    },
  ),
);
