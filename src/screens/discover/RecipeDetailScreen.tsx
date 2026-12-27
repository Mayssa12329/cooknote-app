import { useCallback, useState } from 'react';
import { ActivityIndicator, Image, StyleSheet, View } from 'react-native';

import { Badge, Button, Text } from '@/components/atoms';
import { ErrorState } from '@/components/molecules/ErrorState';
import { ServingsSelector } from '@/components/molecules/ServingsSelector';
import { AppLayout } from '@/components/templates';
import { useAsync } from '@/hooks/useAsync';
import { useTheme } from '@/hooks/useTheme';
import { useAuthStore } from '@/store/useAuthStore';
import { useFavoritesStore, useIsFavorite } from '@/store/useFavoritesStore';
import { useRecipesStore } from '@/store/useRecipesStore';
import { useShoppingStore } from '@/store/useShoppingStore';
import { CATEGORY_LABELS, DIFFICULTY_LABELS } from '@/types/recipe';
import { scaleQuantity } from '@/utils/scaleQuantity';

// Utilisé par la stack Découvrir et la stack Mes recettes.
interface Props {
  route: { params: { recipeId: string } };
}

export function RecipeDetailScreen({ route }: Props) {
  const { recipeId } = route.params;
  const { theme } = useTheme();
  const userId = useAuthStore(state => state.currentUser?.id ?? '');
  const fetchById = useRecipesStore(state => state.fetchById);
  const isFavorite = useIsFavorite(userId, recipeId);
  const toggleFavorite = useFavoritesStore(state => state.toggleFavorite);
  const addFromRecipe = useShoppingStore(state => state.addFromRecipe);

  const task = useCallback(() => fetchById(recipeId), [fetchById, recipeId]);
  const { data: recipe, loading, error, retry } = useAsync(task);

  // null tant que l'utilisateur n'a rien choisi : on affiche alors le nombre de la recette.
  const [chosenServings, setChosenServings] = useState<number | null>(null);
  const [added, setAdded] = useState(false);

  if (loading) {
    return (
      <View style={styles.center}>
        <ActivityIndicator color={theme.colors.primary} />
      </View>
    );
  }
  if (error !== null || recipe === null) {
    return <ErrorState message={error ?? 'Recette introuvable.'} onRetry={retry} />;
  }

  const servings = chosenServings ?? recipe.servings;
  const ingredients = recipe.ingredients.map(ingredient => ({
    ...ingredient,
    quantity: scaleQuantity(ingredient.quantity, recipe.servings, servings),
  }));

  return (
    <AppLayout scroll>
      <View style={styles.content}>
        {recipe.image.startsWith('file://') ? (
          <Image source={{ uri: recipe.image }} style={styles.image} />
        ) : (
          <View style={[styles.image, styles.center, { backgroundColor: theme.colors.surface }]}>
            <Text variant="title">🍽️</Text>
          </View>
        )}
        <Text variant="title">{recipe.title}</Text>
        <View style={styles.row}>
          <Badge label={CATEGORY_LABELS[recipe.category]} />
          <Badge label={DIFFICULTY_LABELS[recipe.difficulty]} />
          <Badge label={`${recipe.durationMin} min`} />
        </View>

        <Button
          label={isFavorite ? '❤️ Retirer des favoris' : '🤍 Ajouter aux favoris'}
          variant="secondary"
          onPress={() => toggleFavorite(userId, recipe.id)}
        />

        <ServingsSelector
          value={servings}
          onChange={value => {
            setChosenServings(value);
            setAdded(false);
          }}
        />

        <Text variant="subtitle">Ingrédients</Text>
        {ingredients.map((ingredient, index) => (
          <Text key={`${ingredient.name}-${index}`}>
            • {ingredient.name} : {ingredient.quantity} {ingredient.unit}
          </Text>
        ))}

        <Button
          label={added ? 'Ajoutée à la liste ✓' : 'Ajouter à ma liste de courses'}
          disabled={added}
          onPress={() => {
            addFromRecipe(userId, { ...recipe, servings, ingredients });
            setAdded(true);
          }}
        />

        <Text variant="subtitle">Étapes</Text>
        {recipe.steps.map((step, index) => (
          <Text key={`${index}-${step}`}>
            {index + 1}. {step}
          </Text>
        ))}
      </View>
    </AppLayout>
  );
}

const styles = StyleSheet.create({
  center: { flex: 1, justifyContent: 'center', alignItems: 'center' },
  content: { gap: 12 },
  image: { height: 180, borderRadius: 12, flex: 0 },
  row: { flexDirection: 'row', flexWrap: 'wrap', gap: 8 },
});
