/**
 * Écran Détail d'une recette (F5) :
 * - Image, catégorie, difficulté, durée, ingrédients et étapes
 * - Sélecteur du nombre de personnes (1 à 8) avec quantités recalculées
 * - Bouton favori + bouton « Ajouter à ma liste de courses »
 */
import React, { useEffect, useState } from 'react';
import {
  ActivityIndicator,
  Alert,
  Image,
  Pressable,
  StyleSheet,
  View,
} from 'react-native';

import { Button, Icon, Text, type IconName } from '@/components/atoms';
import { EmptyState } from '@/components/molecules';
import { AppLayout } from '@/components/templates';
import { useTheme } from '@/hooks/useTheme';
import { useAuthStore } from '@/store/useAuthStore';
import { useFavoriteIds, useFavoritesStore } from '@/store/useFavoritesStore';
import { useRecipesStore } from '@/store/useRecipesStore';
import { useShoppingStore } from '@/store/useShoppingStore';
import { CATEGORY_LABELS, DIFFICULTY_LABELS, type Recipe } from '@/types';
import { formatScaledQuantity } from '@/utils/scaleQuantity';

interface Props {
  navigation: { goBack: () => void };
  route: { params: { recipeId: string } };
}

function MetaItem({ icon, label }: { icon: IconName; label: string }) {
  const { theme } = useTheme();
  return (
    <View style={styles.metaItem}>
      <Icon name={icon} size={16} color={theme.colors.textMuted} />
      <Text variant="caption" muted>
        {label}
      </Text>
    </View>
  );
}

export function RecipeDetailScreen({ navigation, route }: Props) {
  const { theme } = useTheme();
  const userId = useAuthStore(state => state.currentUser?.id ?? '');

  const cachedRecipe = useRecipesStore(state =>
    state.getRecipeById(userId, route.params.recipeId),
  );
  const fetchRecipeById = useRecipesStore(state => state.fetchRecipeById);
  const favoriteIds = useFavoriteIds(userId);
  const toggleFavorite = useFavoritesStore(state => state.toggleFavorite);
  const addToShopping = useShoppingStore(state => state.addFromRecipe);

  const [recipe, setRecipe] = useState<Recipe | null>(cachedRecipe);
  const [servings, setServings] = useState<number>(
    cachedRecipe?.servings ?? 2,
  );
  const [loading, setLoading] = useState(cachedRecipe === null);
  const [error, setError] = useState<string | null>(null);

  const loadRecipe = async () => {
    setLoading(true);
    setError(null);
    try {
      const fetched = await fetchRecipeById(userId, route.params.recipeId);
      setRecipe(fetched);
      setServings(fetched.servings);
    } catch (err) {
      setError(
        err instanceof Error ? err.message : 'Recette introuvable.',
      );
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    if (cachedRecipe !== null) {
      setRecipe(cachedRecipe);
      setServings(cachedRecipe.servings);
      setLoading(false);
      return;
    }
    loadRecipe();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [route.params.recipeId]);

  const headerLeft = (
    <Pressable
      accessibilityRole="button"
      accessibilityLabel="Retour"
      hitSlop={12}
      onPress={navigation.goBack}
    >
      <Icon name="chevron-back" size={24} color={theme.colors.text} />
    </Pressable>
  );

  if (loading) {
    return (
      <AppLayout title="Recette" headerLeft={headerLeft}>
        <View style={styles.center}>
          <ActivityIndicator size="large" color={theme.colors.primary} />
        </View>
      </AppLayout>
    );
  }

  if (recipe === null) {
    return (
      <AppLayout title="Recette" headerLeft={headerLeft}>
        <View style={styles.center}>
          <EmptyState
            icon="alert-circle-outline"
            title="Recette introuvable"
            description={error ?? "Cette recette n'est plus disponible."}
          />
          <Button label="Réessayer" onPress={loadRecipe} />
        </View>
      </AppLayout>
    );
  }

  const isFavorite = favoriteIds.includes(recipe.id);
  const hasPhoto = recipe.image.startsWith('file://');

  const handleAddToShopping = () => {
    addToShopping(userId, recipe, servings);
    Alert.alert(
      'Liste de courses',
      `${recipe.ingredients.length} ingrédient(s) ajouté(s) pour ${servings} personne(s).`,
    );
  };

  return (
    <AppLayout
      title={recipe.title}
      headerLeft={headerLeft}
      headerRight={
        <Pressable
          accessibilityRole="button"
          accessibilityLabel={
            isFavorite ? 'Retirer des favoris' : 'Ajouter aux favoris'
          }
          hitSlop={12}
          onPress={() => toggleFavorite(userId, recipe.id)}
        >
          <Icon
            name={isFavorite ? 'heart' : 'heart-outline'}
            size={24}
            color={theme.colors.primary}
          />
        </Pressable>
      }
      scroll
    >
      {hasPhoto ? (
        <Image
          source={{ uri: recipe.image }}
          style={[styles.hero, { borderRadius: theme.radii.md }]}
        />
      ) : null}

      <View style={styles.metaRow}>
        <MetaItem
          icon="pricetag-outline"
          label={CATEGORY_LABELS[recipe.category]}
        />
        <MetaItem
          icon="speedometer-outline"
          label={DIFFICULTY_LABELS[recipe.difficulty]}
        />
        <MetaItem icon="time-outline" label={`${recipe.durationMin} min`} />
      </View>

      <View
        style={[
          styles.servingsBar,
          {
            backgroundColor: theme.colors.surface,
            borderColor: theme.colors.border,
            borderRadius: theme.radii.md,
          },
        ]}
      >
        <Text variant="subtitle">Personnes</Text>
        <View style={styles.servingsControls}>
          <Pressable
            accessibilityLabel="Diminuer"
            onPress={() => setServings(s => Math.max(1, s - 1))}
            style={[styles.stepBtn, { borderColor: theme.colors.border }]}
          >
            <Icon name="remove" size={18} color={theme.colors.text} />
          </Pressable>
          <Text variant="subtitle" style={styles.servingsValue}>
            {servings}
          </Text>
          <Pressable
            accessibilityLabel="Augmenter"
            onPress={() => setServings(s => Math.min(8, s + 1))}
            style={[styles.stepBtn, { borderColor: theme.colors.border }]}
          >
            <Icon name="add" size={18} color={theme.colors.text} />
          </Pressable>
        </View>
      </View>

      <Text variant="subtitle" style={styles.sectionTitle}>
        Ingrédients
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
        {recipe.ingredients.map((ing, index) => (
          <View key={`${ing.name}-${index}`} style={styles.ingredientRow}>
            <Text variant="body">{ing.name}</Text>
            <Text variant="body" muted>
              {formatScaledQuantity(ing.quantity, recipe.servings, servings)}{' '}
              {ing.unit}
            </Text>
          </View>
        ))}
      </View>

      <Button
        label="Ajouter à ma liste de courses"
        onPress={handleAddToShopping}
      />

      <Text variant="subtitle" style={styles.sectionTitle}>
        Préparation
      </Text>
      <View style={styles.stepsList}>
        {recipe.steps.map((step, index) => (
          <View
            key={`step-${index}`}
            style={[
              styles.stepCard,
              {
                backgroundColor: theme.colors.card,
                borderColor: theme.colors.border,
                borderRadius: theme.radii.md,
              },
            ]}
          >
            <Text variant="caption" color={theme.colors.primary}>
              Étape {index + 1}
            </Text>
            <Text variant="body">{step}</Text>
          </View>
        ))}
      </View>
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
  hero: {
    width: '100%',
    height: 180,
    marginBottom: 14,
  },
  metaRow: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 16,
    marginBottom: 14,
  },
  metaItem: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
  },
  servingsBar: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    borderWidth: 1,
    paddingHorizontal: 14,
    paddingVertical: 10,
    marginBottom: 16,
  },
  servingsControls: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
  },
  stepBtn: {
    width: 32,
    height: 32,
    borderRadius: 16,
    borderWidth: 1,
    alignItems: 'center',
    justifyContent: 'center',
  },
  servingsValue: {
    minWidth: 24,
    textAlign: 'center',
  },
  sectionTitle: {
    marginTop: 16,
    marginBottom: 8,
  },
  card: {
    borderWidth: 1,
    padding: 14,
    gap: 8,
    marginBottom: 16,
  },
  ingredientRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
  },
  stepsList: {
    gap: 10,
    marginBottom: 24,
  },
  stepCard: {
    borderWidth: 1,
    padding: 14,
    gap: 4,
  },
});
