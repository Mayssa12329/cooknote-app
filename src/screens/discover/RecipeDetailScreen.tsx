/**
 * Écran Détail d'une recette.
 *
 * Il est partagé par les onglets Découvrir et Mes recettes : on décrit donc les
 * props minimales réellement utilisées (retour + identifiant de recette) au lieu
 * de dépendre d'une pile de navigation précise.
 */
import React from 'react';
import { Alert, Pressable, StyleSheet, View } from 'react-native';

import { Button, Icon, Text, type IconName } from '@/components/atoms';
import { EmptyState } from '@/components/molecules';
import { AppLayout } from '@/components/templates';
import { useTheme } from '@/hooks/useTheme';
import { useAuthStore } from '@/store/useAuthStore';
import { useRecipeStore } from '@/store/useRecipeStore';
import { useShoppingStore } from '@/store/useShoppingStore';
import { CATEGORY_LABELS, DIFFICULTY_LABELS } from '@/types';

interface Props {
  navigation: { goBack: () => void };
  route: { params: { recipeId: string } };
}

/** Tableau vide partagé : évite de recréer une référence à chaque rendu. */
const EMPTY_IDS: string[] = [];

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

  const recipe = useRecipeStore(state =>
    state.getRecipeById(userId, route.params.recipeId),
  );
  const favorites = useRecipeStore(
    state => state.favoritesByUser[userId] ?? EMPTY_IDS,
  );
  const toggleFavorite = useRecipeStore(state => state.toggleFavorite);
  const addToShopping = useShoppingStore(state => state.addFromRecipe);

  if (recipe === null) {
    return (
      <AppLayout
        title="Recette"
        headerLeft={
          <Pressable
            accessibilityRole="button"
            accessibilityLabel="Retour"
            hitSlop={12}
            onPress={navigation.goBack}
          >
            <Icon name="chevron-back" size={24} color={theme.colors.text} />
          </Pressable>
        }
      >
        <EmptyState
          icon="alert-circle-outline"
          title="Recette introuvable"
          description="Cette recette n'est plus disponible."
        />
      </AppLayout>
    );
  }

  const isFavorite = favorites.includes(recipe.id);

  const handleAddToShopping = () => {
    addToShopping(userId, recipe);
    Alert.alert(
      'Liste de courses',
      `${recipe.ingredients.length} ingrédient(s) ajouté(s) à votre liste.`,
    );
  };

  return (
    <AppLayout
      title={recipe.title}
      headerLeft={
        <Pressable
          accessibilityRole="button"
          accessibilityLabel="Retour"
          hitSlop={12}
          onPress={navigation.goBack}
        >
          <Icon name="chevron-back" size={24} color={theme.colors.text} />
        </Pressable>
      }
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
        <MetaItem icon="people-outline" label={`${recipe.servings} pers.`} />
      </View>

      <Button
        label="Ajouter à ma liste de courses"
        variant="secondary"
        style={styles.shoppingButton}
        onPress={handleAddToShopping}
      />

      <Text variant="subtitle" style={styles.section}>
        Ingrédients
      </Text>
      {recipe.ingredients.map((ingredient, index) => (
        <View
          key={`${ingredient.name}-${index}`}
          style={[styles.ingredientRow, { borderBottomColor: theme.colors.border }]}
        >
          <Text variant="body" numberOfLines={1} style={styles.ingredientName}>
            {ingredient.name}
          </Text>
          <Text variant="body" muted>
            {ingredient.quantity} {ingredient.unit}
          </Text>
        </View>
      ))}

      <Text variant="subtitle" style={styles.section}>
        Préparation
      </Text>
      {recipe.steps.map((step, index) => (
        <View key={`step-${index}`} style={styles.stepRow}>
          <View
            style={[styles.stepBadge, { backgroundColor: theme.colors.primary }]}
          >
            <Text variant="caption" color={theme.colors.textInverse}>
              {index + 1}
            </Text>
          </View>
          <Text variant="body" style={styles.stepText}>
            {step}
          </Text>
        </View>
      ))}
    </AppLayout>
  );
}

const styles = StyleSheet.create({
  metaRow: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 16,
    marginBottom: 8,
  },
  metaItem: {
    alignItems: 'center',
    flexDirection: 'row',
    gap: 4,
  },
  section: {
    marginBottom: 8,
    marginTop: 16,
  },
  shoppingButton: {
    marginTop: 16,
  },
  ingredientRow: {
    alignItems: 'center',
    borderBottomWidth: StyleSheet.hairlineWidth,
    flexDirection: 'row',
    justifyContent: 'space-between',
    paddingVertical: 10,
  },
  ingredientName: {
    flex: 1,
    paddingRight: 12,
  },
  stepRow: {
    flexDirection: 'row',
    gap: 12,
    marginBottom: 12,
  },
  stepBadge: {
    alignItems: 'center',
    borderRadius: 12,
    height: 24,
    justifyContent: 'center',
    width: 24,
  },
  stepText: {
    flex: 1,
  },
});
