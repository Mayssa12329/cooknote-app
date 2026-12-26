/**
 * Aiguillage racine de la navigation.
 *
 * - aucun utilisateur connecté ➜ pile d'authentification (connexion / inscription) ;
 * - utilisateur connecté ➜ application principale (les 4 onglets de AppTabs).
 *
 * Grâce à la session persistée dans MMKV, un utilisateur déjà connecté arrive
 * directement dans l'application après avoir relancé celle-ci.
 */
import React from 'react';

import { useAuthStore } from '@/store/useAuthStore';

import { AppTabs } from './AppTabs';
import { AuthStack } from './AuthStack';

export function RootNavigator() {
  const currentUser = useAuthStore(state => state.currentUser);

  return currentUser === null ? <AuthStack /> : <AppTabs />;
}
