/**
 * Écran Découvrir : le catalogue de recettes embarqué.
 *
 * Recherche par titre et filtre par catégorie. L'écran ne lit jamais le dépôt
 * ni MMKV : il consomme `useRecipeStore` (catalogue) et `useAuthStore` (session).
 */
import type { NativeStackScreenProps } from '@react-navigation/native-stack';
import React, { useMemo, useState } from 'react';
import { FlatList, ScrollView, StyleSheet, View } from 'react-native';

import { Chip, Input } from '@/components/atoms';
import { EmptyState, RecipeCard } from '@/components/molecules';
import { AppLayout } from '@/components/templates';
import { ProfileButton } from '@/navigation/ProfileButton';
import type { DiscoverStackParamList } from '@/navigation/types';
import { useAuthStore } from '@/store/useAuthStore';
import { useRecipeStore } from '@/store/useRecipeStore';
import { CATEGORIES, CATEGORY_LABELS, type Category } from '@/types';

type Props = NativeStackScreenProps<DiscoverStackParamList, 'Discover'>;

/** Séparateur de liste stable, défini hors du composant (pas de recréation). */
function ItemSeparator() {
  return <View style={styles.separator} />;
}

export function DiscoverScreen({ navigation }: Props) {
  const userId = useAuthStore(state => state.currentUser?.id ?? '');
  const catalogue = useRecipeStore(state => state.catalogue);
  const favoritesByUser = useRecipeStore(state => state.favoritesByUser);

  const [query, setQuery] = useState('');
  const [category, setCategory] = useState<Category | null>(null);

  const favorites = favoritesByUser[userId] ?? [];

  const recipes = useMemo(() => {
    const normalized = query.trim().toLowerCase();
    return catalogue.filter(recipe => {
      const matchesCategory = category === null || recipe.category === category;
      const matchesQuery =
        normalized.length === 0 ||
        recipe.title.toLowerCase().includes(normalized);
      return matchesCategory && matchesQuery;
    });
  }, [catalogue, category, query]);

  return (
    <AppLayout title="Découvrir" headerRight={<ProfileButton />}>
      <Input
        placeholder="Rechercher une recette…"
        autoCorrect={false}
        returnKeyType="search"
        value={query}
        onChangeText={setQuery}
      />

      <ScrollView
        horizontal
        showsHorizontalScrollIndicator={false}
        style={styles.filters}
        contentContainerStyle={styles.filtersContent}
      >
        <Chip
          label="Toutes"
          selected={category === null}
          onPress={() => setCategory(null)}
        />
        {CATEGORIES.map(value => (
          <Chip
            key={value}
            label={CATEGORY_LABELS[value]}
            selected={category === value}
            onPress={() => setCategory(value)}
          />
        ))}
      </ScrollView>

      <FlatList
        data={recipes}
        keyExtractor={recipe => recipe.id}
        renderItem={({ item }) => (
          <RecipeCard
            recipe={item}
            favorite={favorites.includes(item.id)}
            onPress={() =>
              navigation.navigate('RecipeDetail', { recipeId: item.id })
            }
          />
        )}
        ItemSeparatorComponent={ItemSeparator}
        ListEmptyComponent={
          <EmptyState
            icon="search-outline"
            title="Aucune recette"
            description="Essayez un autre mot-clé ou une autre catégorie."
          />
        }
        contentContainerStyle={recipes.length === 0 ? styles.emptyList : null}
        showsVerticalScrollIndicator={false}
      />
    </AppLayout>
  );
}

const styles = StyleSheet.create({
  filters: {
    flexGrow: 0,
    marginBottom: 12,
  },
  filtersContent: {
    gap: 8,
    paddingRight: 8,
  },
  separator: {
    height: 12,
  },
  emptyList: {
    flexGrow: 1,
  },
});
