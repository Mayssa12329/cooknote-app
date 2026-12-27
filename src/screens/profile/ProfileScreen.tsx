import { StyleSheet, Switch, View } from 'react-native';

import { Button, Text } from '@/components/atoms';
import { AppLayout } from '@/components/templates';
import { useTheme } from '@/hooks/useTheme';
import { useAuthStore } from '@/store/useAuthStore';
import { useFavoriteIds } from '@/store/useFavoritesStore';
import { useJournalStats } from '@/store/useJournalStore';
import { useRecipesStore, useUserRecipes } from '@/store/useRecipesStore';

export function ProfileScreen() {
  const { theme, setMode } = useTheme();
  const name = useAuthStore(state => state.currentUser?.name ?? '');
  const userId = useAuthStore(state => state.currentUser?.id ?? '');
  const signOut = useAuthStore(state => state.signOut);
  const favoriteCount = useFavoriteIds(userId).length;
  const createdCount = useUserRecipes(userId).length;
  const { count: cookedCount, averageRating } = useJournalStats(userId);
  const simulateErrors = useRecipesStore(state => state.simulateErrors);
  const setSimulateErrors = useRecipesStore(state => state.setSimulateErrors);

  const stats = [
    { label: 'Favoris', value: String(favoriteCount) },
    { label: 'Recettes créées', value: String(createdCount) },
    { label: 'Plats réalisés', value: String(cookedCount) },
    { label: 'Note moyenne', value: cookedCount > 0 ? `${averageRating} / 5` : '—' },
  ];

  return (
    <AppLayout scroll>
      <View style={styles.container}>
        <Text variant="title">{name}</Text>

        <Text variant="subtitle">Statistiques</Text>
        {stats.map(stat => (
          <View key={stat.label} style={styles.line}>
            <Text>{stat.label}</Text>
            <Text variant="subtitle">{stat.value}</Text>
          </View>
        ))}

        <Text variant="subtitle">Réglages</Text>
        <View style={styles.line}>
          <Text>Thème sombre</Text>
          <Switch
            accessibilityLabel="Thème sombre"
            value={theme.isDark}
            onValueChange={dark => setMode(dark ? 'dark' : 'light')}
          />
        </View>
        <View style={styles.line}>
          <Text>Simuler des erreurs</Text>
          <Switch
            accessibilityLabel="Simuler des erreurs"
            value={simulateErrors}
            onValueChange={setSimulateErrors}
          />
        </View>

        <Button label="Déconnexion" variant="danger" onPress={signOut} />
      </View>
    </AppLayout>
  );
}

const styles = StyleSheet.create({
  container: { gap: 12 },
  line: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center' },
});
