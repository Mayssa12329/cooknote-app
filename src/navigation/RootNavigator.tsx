/**
 * Aiguillage racine de la navigation.
 *
 * - aucun utilisateur connecté ➜ pile d'authentification (connexion / inscription) ;
 * - utilisateur connecté ➜ application principale (onglets).
 *
 * Grâce à la session persistée dans MMKV, un utilisateur déjà connecté arrive
 * directement dans l'application après avoir relancé celle-ci.
 */
import React from 'react';

import { useAuthStore } from '@/store/useAuthStore';

import { AuthStack } from './AuthStack';
import { MainTabs } from './MainTabs';

export function RootNavigator() {
  const currentUser = useAuthStore(state => state.currentUser);

  return currentUser === null ? <AuthStack /> : <MainTabs />;
}
