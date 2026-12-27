/**
 * Store Zustand d'authentification.
 *
 * Il expose l'utilisateur connecté, l'état de chargement et les actions
 * `signUp`, `signIn` et `signOut`. Le tout est persisté dans MMKV : l'utilisateur
 * reste connecté après avoir fermé l'application.
 *
 * Les écrans ne parlent jamais au dépôt ni à MMKV directement : ils utilisent
 * ce store (architecture écran ➜ store ➜ (repository | persist/MMKV)).
 */
import { create } from 'zustand';
import { createJSONStorage, persist } from 'zustand/middleware';

import { userRepository } from '@/repositories/userRepository';
import { zustandStorage } from '@/store/storage';
import type { RequestStatus, SignInPayload, SignUpPayload, User } from '@/types';

interface AuthState {
  /** Utilisateur actuellement connecté, ou `null`. */
  currentUser: User | null;
  status: RequestStatus;
  error: string | null;
  signUp: (payload: SignUpPayload) => Promise<boolean>;
  signIn: (payload: SignInPayload) => Promise<boolean>;
  signOut: () => void;
  clearError: () => void;
}

export const useAuthStore = create<AuthState>()(
  persist(
    set => ({
      currentUser: null,
      status: 'idle',
      error: null,

      signUp: async ({ name, email, password }) => {
        set({ status: 'loading', error: null });
        const user = await userRepository.create({ name, email, password });
        if (user === null) {
          set({
            status: 'error',
            error: 'Un compte existe déjà avec cet e-mail.',
          });
          return false;
        }
        // Le compte est créé, mais l'utilisateur n'est pas connecté
        // automatiquement : il se connecte ensuite via l'écran de connexion,
        // qui vérifie les identifiants en base.
        set({ status: 'success' });
        return true;
      },

      signIn: async ({ email, password }) => {
        set({ status: 'loading', error: null });
        const user = await userRepository.authenticate(email, password);
        if (user === null) {
          set({
            status: 'error',
            error: 'Identifiants incorrects.',
          });
          return false;
        }
        set({ status: 'success', currentUser: user });
        return true;
      },

      signOut: () => set({ currentUser: null, status: 'idle', error: null }),

      clearError: () => set({ error: null }),
    }),
    {
      name: 'cooknote-auth',
      storage: createJSONStorage(() => zustandStorage),
      // On ne persiste que la session : l'état de chargement est transitoire.
      partialize: state => ({ currentUser: state.currentUser }),
    },
  ),
);
