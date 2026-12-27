/**
 * Écran Profil (F10) :
 * - Nom de l'utilisateur
 * - Thème clair / sombre (Context persisté dans MMKV)
 * - Statistiques (favoris, recettes créées, plats réalisés, note moyenne)
 * - Réglage « Simuler des erreurs »
 * - Déconnexion
 */
import React, { useState } from 'react';
import { StyleSheet, Switch, View } from 'react-native';

import { Button, Text } from '@/components/atoms';
import { AppLayout } from '@/components/templates';
import { useTheme } from '@/hooks/useTheme';
import {
  isSimulateErrorsEnabled,
  setSimulateErrors,
} from '@/repositories/recipeRepository';
import { useAuthStore } from '@/store/useAuthStore';
import { useFavoriteIds } from '@/store/useFavoritesStore';
import { useJournalStats } from '@/store/useJournalStore';
import { useUserRecipes } from '@/store/useRecipesStore';

export function ProfileScreen() {
  const { theme, toggleTheme } = useTheme();
  const user = useAuthStore(state => state.currentUser);
  const signOut = useAuthStore(state => state.signOut);

  const userId = user?.id ?? '';
  const favoriteIds = useFavoriteIds(userId);
  const userRecipes = useUserRecipes(userId);
  const journalStats = useJournalStats(userId);

  const [simulateErrors, setSimulateErrorsState] = useState(
    isSimulateErrorsEnabled,
  );

  const handleToggleSimulateErrors = (enabled: boolean) => {
    setSimulateErrors(enabled);
    setSimulateErrorsState(enabled);
  };

  return (
    <AppLayout scroll>
      <View
        style={[
          styles.card,
          {
            backgroundColor: theme.colors.surface,
            borderColor: theme.colors.border,
            borderRadius: theme.radii.md,
          },
        ]}
      >
        <Text variant="subtitle">{user?.name ?? 'Utilisateur'}</Text>
        <Text variant="caption" muted>
          {user?.email ?? ''}
        </Text>
      </View>

      <Text variant="subtitle" style={styles.sectionTitle}>
        Statistiques
      </Text>
      <View
        style={[
          styles.card,
          {
            backgroundColor: theme.colors.surface,
            borderColor: theme.colors.border,
            borderRadius: theme.radii.md,
          },
        ]}
      >
        <View style={styles.statRow}>
          <Text variant="body">Favoris</Text>
          <Text variant="subtitle">{favoriteIds.length}</Text>
        </View>
        <View style={styles.statRow}>
          <Text variant="body">Recettes créées</Text>
          <Text variant="subtitle">{userRecipes.length}</Text>
        </View>
        <View style={styles.statRow}>
          <Text variant="body">Plats réalisés</Text>
          <Text variant="subtitle">{journalStats.count}</Text>
        </View>
        <View style={styles.statRow}>
          <Text variant="body">Note moyenne</Text>
          <Text variant="subtitle">
            {journalStats.count > 0 ? `${journalStats.averageRating} / 5` : '—'}
          </Text>
        </View>
      </View>

      <Text variant="subtitle" style={styles.sectionTitle}>
        Préférences
      </Text>
      <View
        style={[
          styles.card,
          {
            backgroundColor: theme.colors.surface,
            borderColor: theme.colors.border,
            borderRadius: theme.radii.md,
          },
        ]}
      >
        <View style={styles.switchRow}>
          <Text variant="body">Thème sombre</Text>
          <Switch value={theme.isDark} onValueChange={toggleTheme} />
        </View>
        <View style={styles.switchRow}>
          <View style={styles.switchText}>
            <Text variant="body">Simuler des erreurs</Text>
            <Text variant="caption" muted>
              Fait échouer 1 requête sur 3 du catalogue
            </Text>
          </View>
          <Switch
            value={simulateErrors}
            onValueChange={handleToggleSimulateErrors}
          />
        </View>
      </View>

      <Button label="Se déconnecter" variant="danger" onPress={signOut} />
    </AppLayout>
  );
}

const styles = StyleSheet.create({
  card: {
    borderWidth: 1,
    padding: 16,
    gap: 10,
    marginBottom: 16,
  },
  sectionTitle: {
    marginBottom: 8,
  },
  statRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
  },
  switchRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  switchText: {
    flex: 1,
    paddingRight: 12,
  },
});
