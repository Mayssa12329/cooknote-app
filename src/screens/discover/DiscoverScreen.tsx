/**
 * Écran Découvrir (F3) :
 * - Recette du jour (getRandom) avec bouton pour en tirer une autre
 * - Grille des catégories (FlatList à 2 colonnes) -> CategoryScreen
 * - Recherche avec debounce (~400 ms) sur titre et ingrédients + filtres difficulté / durée
 * - États obligatoires : chargement, liste vide, erreur avec Réessayer
 */
import React, { useCallback, useEffect, useMemo, useState } from 'react';
import {
  ActivityIndicator,
  FlatList,
  Pressable,
  ScrollView,
  StyleSheet,
  View,
} from 'react-native';

import { Badge, Button, Chip, Icon, Text } from '@/components/atoms';
import { EmptyState, RecipeCard, SearchBar } from '@/components/molecules';
import { AppLayout } from '@/components/templates';
import { useTheme } from '@/hooks/useTheme';
import { ProfileButton } from '@/navigation/ProfileButton';
import type { DiscoverScreenProps } from '@/navigation/types';
import * as recipeRepository from '@/repositories/recipeRepository';
import { useAuthStore } from '@/store/useAuthStore';
import { useFavoriteIds } from '@/store/useFavoritesStore';
import { useRecipesStore } from '@/store/useRecipesStore';
import {
  CATEGORIES,
  CATEGORY_LABELS,
  DIFFICULTIES,
  DIFFICULTY_LABELS,
  type Category,
  type Difficulty,
  type Recipe,
} from '@/types';

const DURATION_FILTERS = [
  { label: 'Toutes', max: null },
  { label: '≤ 15 min', max: 15 },
  { label: '≤ 30 min', max: 30 },
  { label: '≤ 45 min', max: 45 },
] as const;

function ItemSeparator() {
  return <View style={styles.separator} />;
}

export function DiscoverScreen({
  navigation,
}: DiscoverScreenProps<'Discover'>) {
  const { theme } = useTheme();
  const userId = useAuthStore(state => state.currentUser?.id ?? '');

  const catalogue = useRecipesStore(state => state.catalogue);
  const status = useRecipesStore(state => state.status);
  const error = useRecipesStore(state => state.error);
  const loadCatalogue = useRecipesStore(state => state.loadCatalogue);
  const retry = useRecipesStore(state => state.retry);
  const favoriteIds = useFavoriteIds(userId);

  const [query, setQuery] = useState('');
  const [debouncedQuery, setDebouncedQuery] = useState('');
  const [difficulty, setDifficulty] = useState<Difficulty | null>(null);
  const [maxDuration, setMaxDuration] = useState<number | null>(null);
  const [dailyRecipe, setDailyRecipe] = useState<Recipe | null>(null);
  const [dailyLoading, setDailyLoading] = useState(false);

  useEffect(() => {
    if (status === 'idle') {
      loadCatalogue();
    }
  }, [loadCatalogue, status]);

  const pickRandomRecipe = useCallback(async () => {
    setDailyLoading(true);
    try {
      const random = await recipeRepository.getRandom();
      setDailyRecipe(random);
    } catch {
      if (catalogue.length > 0) {
        const fallback =
          catalogue[Math.floor(Math.random() * catalogue.length)];
        if (fallback) {
          setDailyRecipe(fallback);
        }
      }
    } finally {
      setDailyLoading(false);
    }
  }, [catalogue]);

  useEffect(() => {
    if (dailyRecipe === null && status === 'success') {
      pickRandomRecipe();
    }
  }, [dailyRecipe, pickRandomRecipe, status]);

  useEffect(() => {
    const timer = setTimeout(() => {
      setDebouncedQuery(query.trim().toLowerCase());
    }, 400);
    return () => clearTimeout(timer);
  }, [query]);

  const openRecipe = useCallback(
    (recipeId: string) => navigation.navigate('RecipeDetail', { recipeId }),
    [navigation],
  );

  const hasActiveFilters =
    debouncedQuery.length > 0 || difficulty !== null || maxDuration !== null;

  const filteredRecipes = useMemo(() => {
    return catalogue.filter(recipe => {
      if (difficulty !== null && recipe.difficulty !== difficulty) {
        return false;
      }
      if (maxDuration !== null && recipe.durationMin > maxDuration) {
        return false;
      }
      if (debouncedQuery.length === 0) {
        return true;
      }
      const inTitle = recipe.title.toLowerCase().includes(debouncedQuery);
      const inIngredients = recipe.ingredients.some(ing =>
        ing.name.toLowerCase().includes(debouncedQuery),
      );
      return inTitle || inIngredients;
    });
  }, [catalogue, debouncedQuery, difficulty, maxDuration]);

  if (status === 'loading' && catalogue.length === 0) {
    return (
      <AppLayout title="Découvrir" headerRight={<ProfileButton />}>
        <View style={styles.center}>
          <ActivityIndicator size="large" color={theme.colors.primary} />
          <Text variant="caption" muted style={styles.loadingText}>
            Chargement des recettes…
          </Text>
        </View>
      </AppLayout>
    );
  }

  if (status === 'error' && catalogue.length === 0) {
    return (
      <AppLayout title="Découvrir" headerRight={<ProfileButton />}>
        <View style={styles.center}>
          <EmptyState
            icon="alert-circle-outline"
            title="Impossible de charger le catalogue"
            description={error ?? 'Une erreur est survenue.'}
          />
          <Button label="Réessayer" onPress={retry} />
        </View>
      </AppLayout>
    );
  }

  const listHeader = (
    <View style={styles.headerContent}>
      <SearchBar
        value={query}
        onChangeText={setQuery}
        placeholder="Rechercher un plat ou ingrédient…"
      />

      <ScrollView
        horizontal
        showsHorizontalScrollIndicator={false}
        contentContainerStyle={styles.filterRow}
      >
        <Chip
          label="Toutes"
          selected={difficulty === null}
          onPress={() => setDifficulty(null)}
        />
        {DIFFICULTIES.map(value => (
          <Chip
            key={value}
            label={DIFFICULTY_LABELS[value]}
            selected={difficulty === value}
            onPress={() => setDifficulty(difficulty === value ? null : value)}
          />
        ))}
        {DURATION_FILTERS.slice(1).map(item => (
          <Chip
            key={item.label}
            label={item.label}
            selected={maxDuration === item.max}
            onPress={() =>
              setMaxDuration(maxDuration === item.max ? null : item.max)
            }
          />
        ))}
      </ScrollView>

      {!hasActiveFilters ? (
        <>
          <View style={styles.sectionHeader}>
            <Text variant="subtitle">Recette du jour</Text>
            <Pressable
              onPress={pickRandomRecipe}
              disabled={dailyLoading}
              hitSlop={8}
            >
              <Text variant="caption" color={theme.colors.primary}>
                {dailyLoading ? 'Tirage…' : 'Autre recette'}
              </Text>
            </Pressable>
          </View>
          {dailyRecipe !== null ? (
            <RecipeCard
              recipe={dailyRecipe}
              favorite={favoriteIds.includes(dailyRecipe.id)}
              onPress={openRecipe}
            />
          ) : null}

          <Text variant="subtitle" style={styles.sectionTitle}>
            Catégories
          </Text>
          <FlatList<Category>
            data={[...CATEGORIES]}
            keyExtractor={cat => cat}
            numColumns={2}
            scrollEnabled={false}
            columnWrapperStyle={styles.categoryRow}
            renderItem={({ item }) => (
              <Pressable
                onPress={() =>
                  navigation.navigate('Category', { category: item })
                }
                style={({ pressed }) => [
                  styles.categoryCard,
                  {
                    backgroundColor: theme.colors.surface,
                    borderColor: theme.colors.border,
                    borderRadius: theme.radii.md,
                    opacity: pressed ? 0.85 : 1,
                  },
                ]}
              >
                <Icon
                  name="restaurant-outline"
                  size={20}
                  color={theme.colors.primary}
                />
                <Text variant="subtitle" numberOfLines={1}>
                  {CATEGORY_LABELS[item]}
                </Text>
                <Badge
                  label={`${catalogue.filter(r => r.category === item).length} recettes`}
                />
              </Pressable>
            )}
          />

          <Text variant="subtitle" style={styles.sectionTitle}>
            Toutes les recettes
          </Text>
        </>
      ) : null}
    </View>
  );

  return (
    <AppLayout title="Découvrir" headerRight={<ProfileButton />}>
      <FlatList
        data={filteredRecipes}
        keyExtractor={recipe => recipe.id}
        ListHeaderComponent={listHeader}
        renderItem={({ item }) => (
          <RecipeCard
            recipe={item}
            favorite={favoriteIds.includes(item.id)}
            onPress={openRecipe}
          />
        )}
        ItemSeparatorComponent={ItemSeparator}
        ListEmptyComponent={
          <EmptyState
            icon="search-outline"
            title="Aucune recette"
            description="Essayez un autre mot-clé ou ajustez vos filtres."
          />
        }
        showsVerticalScrollIndicator={false}
      />
    </AppLayout>
  );
}

const styles = StyleSheet.create({
  center: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    gap: 12,
  },
  loadingText: {
    marginTop: 8,
  },
  headerContent: {
    gap: 12,
    marginBottom: 12,
  },
  filterRow: {
    gap: 8,
    paddingRight: 8,
  },
  sectionHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginTop: 4,
  },
  sectionTitle: {
    marginTop: 8,
  },
  categoryRow: {
    gap: 10,
    marginBottom: 10,
  },
  categoryCard: {
    flex: 1,
    borderWidth: 1,
    padding: 12,
    gap: 6,
  },
  separator: {
    height: 12,
  },
});
