import { useCallback, useMemo, useState } from 'react';
import { ActivityIndicator, StyleSheet, View } from 'react-native';

import { Button, Chip, Text } from '@/components/atoms';
import { EmptyState } from '@/components/molecules/EmptyState';
import { ErrorState } from '@/components/molecules/ErrorState';
import { RecipeCard } from '@/components/molecules/RecipeCard';
import { SearchBar } from '@/components/molecules/SearchBar';
import { CategoryGrid } from '@/components/organisms/CategoryGrid';
import { RecipeList } from '@/components/organisms/RecipeList';
import { useAsync } from '@/hooks/useAsync';
import { useDebounce } from '@/hooks/useDebounce';
import { useTheme } from '@/hooks/useTheme';
import type { DiscoverScreenProps } from '@/navigation/types';
import { useAuthStore } from '@/store/useAuthStore';
import { useFavoriteIds } from '@/store/useFavoritesStore';
import { useRecipesStore } from '@/store/useRecipesStore';
import { DIFFICULTIES, DIFFICULTY_LABELS } from '@/types/recipe';
import type { Category, Difficulty } from '@/types/recipe';

const DURATIONS = [15, 30, 45];

export function DiscoverScreen({ navigation }: DiscoverScreenProps<'Discover'>) {
  const { theme } = useTheme();
  const [text, setText] = useState('');
  const [difficulty, setDifficulty] = useState<Difficulty | null>(null);
  const [maxDuration, setMaxDuration] = useState<number | null>(null);
  const query = useDebounce(text.trim(), 400);

  const userId = useAuthStore(state => state.currentUser?.id ?? '');
  const favoriteIds = useFavoriteIds(userId);
  const fetchRandom = useRecipesStore(state => state.fetchRandom);
  const searchRecipes = useRecipesStore(state => state.searchRecipes);

  const daily = useAsync(fetchRandom);
  const searchTask = useCallback(() => searchRecipes(query), [searchRecipes, query]);
  const results = useAsync(searchTask);

  const isFiltering = text.trim() !== '' || difficulty !== null || maxDuration !== null;

  const filtered = useMemo(
    () =>
      (results.data ?? []).filter(
        recipe =>
          (difficulty === null || recipe.difficulty === difficulty) &&
          (maxDuration === null || recipe.durationMin <= maxDuration),
      ),
    [results.data, difficulty, maxDuration],
  );

  const openRecipe = useCallback(
    (recipeId: string) => navigation.navigate('RecipeDetail', { recipeId }),
    [navigation],
  );
  const openCategory = useCallback(
    (category: Category) => navigation.navigate('Category', { category }),
    [navigation],
  );

  // La recherche attend encore la fin de la frappe ou la réponse du repository.
  const searching = results.loading || query !== text.trim();
  const spinner = <ActivityIndicator color={theme.colors.primary} />;

  const emptyContent = !isFiltering ? (
    <View />
  ) : searching ? (
    spinner
  ) : results.error !== null ? (
    <ErrorState message={results.error} onRetry={results.retry} />
  ) : (
    <EmptyState title="Aucune recette trouvée" />
  );

  return (
    <RecipeList
      recipes={isFiltering && !searching ? filtered : []}
      favoriteIds={favoriteIds}
      onPressRecipe={openRecipe}
      emptyComponent={emptyContent}
      header={
        <View style={styles.header}>
          <SearchBar value={text} onChangeText={setText} placeholder="Titre ou ingrédient…" />
          <View style={styles.chips}>
            {DIFFICULTIES.map(level => (
              <Chip
                key={level}
                label={DIFFICULTY_LABELS[level]}
                selected={difficulty === level}
                onPress={() => setDifficulty(difficulty === level ? null : level)}
              />
            ))}
          </View>
          <View style={styles.chips}>
            {DURATIONS.map(minutes => (
              <Chip
                key={minutes}
                label={`≤ ${minutes} min`}
                selected={maxDuration === minutes}
                onPress={() => setMaxDuration(maxDuration === minutes ? null : minutes)}
              />
            ))}
          </View>

          {!isFiltering && (
            <>
              <Text variant="subtitle">Recette du jour</Text>
              {daily.loading ? (
                spinner
              ) : daily.error !== null ? (
                <ErrorState message={daily.error} onRetry={daily.retry} />
              ) : daily.data !== null ? (
                <>
                  <RecipeCard
                    recipe={daily.data}
                    favorite={favoriteIds.includes(daily.data.id)}
                    onPress={openRecipe}
                  />
                  <Button label="Une autre recette" variant="secondary" onPress={daily.retry} />
                </>
              ) : null}
              <Text variant="subtitle">Catégories</Text>
              <CategoryGrid onSelect={openCategory} />
            </>
          )}
        </View>
      }
    />
  );
}

const styles = StyleSheet.create({
  header: { gap: 12 },
  chips: { flexDirection: 'row', flexWrap: 'wrap', gap: 8 },
});
