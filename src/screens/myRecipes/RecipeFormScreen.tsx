/**
 * Écran de création d'une recette personnelle.
 *
 * Le formulaire valide la saisie puis délègue l'enregistrement au store
 * `useRecipeStore` : aucun accès direct au stockage depuis l'écran
 * (architecture écran ➜ store).
 */
import type { NativeStackScreenProps } from '@react-navigation/native-stack';
import React, { useState } from 'react';
import { Pressable, StyleSheet, View } from 'react-native';

import { Button, Chip, Icon, Input, Text } from '@/components/atoms';
import { AppLayout } from '@/components/templates';
import { useTheme } from '@/hooks/useTheme';
import type { MyRecipesStackParamList } from '@/navigation/types';
import { useAuthStore } from '@/store/useAuthStore';
import { useRecipeStore } from '@/store/useRecipeStore';
import {
  CATEGORIES,
  CATEGORY_LABELS,
  DIFFICULTIES,
  DIFFICULTY_LABELS,
  type Category,
  type Difficulty,
  type Ingredient,
  type RecipeDraft,
} from '@/types';

type Props = NativeStackScreenProps<MyRecipesStackParamList, 'RecipeForm'>;

interface IngredientRow {
  name: string;
  quantity: string;
  unit: string;
}

const EMPTY_ROW: IngredientRow = { name: '', quantity: '', unit: '' };

/** Convertit une saisie numérique (virgule ou point) en nombre, ou `null`. */
function toNumber(value: string): number | null {
  const parsed = Number(value.replace(',', '.'));
  return Number.isFinite(parsed) ? parsed : null;
}

export function RecipeFormScreen({ navigation }: Props) {
  const { theme } = useTheme();
  const userId = useAuthStore(state => state.currentUser?.id ?? '');
  const addUserRecipe = useRecipeStore(state => state.addUserRecipe);

  const [title, setTitle] = useState('');
  const [category, setCategory] = useState<Category>('plat');
  const [difficulty, setDifficulty] = useState<Difficulty>('facile');
  const [duration, setDuration] = useState('');
  const [servings, setServings] = useState('');
  const [ingredients, setIngredients] = useState<IngredientRow[]>([EMPTY_ROW]);
  const [steps, setSteps] = useState('');
  const [error, setError] = useState<string | null>(null);

  const updateIngredient = (index: number, patch: Partial<IngredientRow>) => {
    setIngredients(rows =>
      rows.map((row, i) => (i === index ? { ...row, ...patch } : row)),
    );
  };

  const handleSave = () => {
    const trimmedTitle = title.trim();
    if (trimmedTitle.length === 0) {
      setError('Donnez un titre à votre recette.');
      return;
    }

    const durationMin = toNumber(duration);
    if (durationMin === null || durationMin <= 0) {
      setError('Indiquez une durée valide, en minutes.');
      return;
    }

    const parsedServings = toNumber(servings);
    if (parsedServings === null || parsedServings <= 0) {
      setError('Indiquez un nombre de portions valide.');
      return;
    }

    const parsedIngredients: Ingredient[] = [];
    for (const row of ingredients) {
      const name = row.name.trim();
      const quantity = toNumber(row.quantity);
      if (name.length === 0 && row.quantity.trim().length === 0) {
        continue;
      }
      if (name.length === 0 || quantity === null || quantity <= 0) {
        setError('Chaque ingrédient doit avoir un nom et une quantité.');
        return;
      }
      parsedIngredients.push({ name, quantity, unit: row.unit.trim() });
    }
    if (parsedIngredients.length === 0) {
      setError('Ajoutez au moins un ingrédient.');
      return;
    }

    const parsedSteps = steps
      .split('\n')
      .map(step => step.trim())
      .filter(step => step.length > 0);
    if (parsedSteps.length === 0) {
      setError('Ajoutez au moins une étape de préparation.');
      return;
    }

    const draft: RecipeDraft = {
      title: trimmedTitle,
      category,
      difficulty,
      durationMin,
      servings: parsedServings,
      image: '',
      ingredients: parsedIngredients,
      steps: parsedSteps,
    };

    const recipe = addUserRecipe(userId, draft);
    setError(null);
    navigation.replace('RecipeDetail', { recipeId: recipe.id });
  };

  return (
    <AppLayout title="Nouvelle recette" scroll keyboardAvoiding>
      <Input
        label="Titre"
        placeholder="Ex. Salade de lentilles"
        value={title}
        onChangeText={text => {
          setTitle(text);
          setError(null);
        }}
      />

      <Text variant="caption" muted style={styles.label}>
        Catégorie
      </Text>
      <View style={styles.chipRow}>
        {CATEGORIES.map(value => (
          <Chip
            key={value}
            label={CATEGORY_LABELS[value]}
            selected={category === value}
            onPress={() => setCategory(value)}
          />
        ))}
      </View>

      <Text variant="caption" muted style={styles.label}>
        Difficulté
      </Text>
      <View style={styles.chipRow}>
        {DIFFICULTIES.map(value => (
          <Chip
            key={value}
            label={DIFFICULTY_LABELS[value]}
            selected={difficulty === value}
            onPress={() => setDifficulty(value)}
          />
        ))}
      </View>

      <View style={styles.inlineRow}>
        <Input
          label="Durée (min)"
          placeholder="20"
          keyboardType="numeric"
          value={duration}
          onChangeText={setDuration}
          containerStyle={styles.half}
        />
        <Input
          label="Portions"
          placeholder="2"
          keyboardType="numeric"
          value={servings}
          onChangeText={setServings}
          containerStyle={styles.half}
        />
      </View>

      <Text variant="caption" muted style={styles.label}>
        Ingrédients
      </Text>
      {ingredients.map((row, index) => (
        <View key={`ingredient-${index}`} style={styles.ingredientRow}>
          <Input
            placeholder="Ingrédient"
            autoCorrect={false}
            value={row.name}
            onChangeText={text => updateIngredient(index, { name: text })}
            containerStyle={[styles.ingredientField, styles.growTall]}
          />
          <Input
            placeholder="Qté"
            keyboardType="numeric"
            value={row.quantity}
            onChangeText={text => updateIngredient(index, { quantity: text })}
            containerStyle={[styles.ingredientField, styles.growShort]}
          />
          <Input
            placeholder="Unité"
            autoCorrect={false}
            value={row.unit}
            onChangeText={text => updateIngredient(index, { unit: text })}
            containerStyle={[styles.ingredientField, styles.growShort]}
          />
          <Pressable
            accessibilityRole="button"
            accessibilityLabel="Supprimer l'ingrédient"
            hitSlop={8}
            disabled={ingredients.length === 1}
            onPress={() =>
              setIngredients(rows => rows.filter((_, i) => i !== index))
            }
            style={styles.removeButton}
          >
            <Icon
              name="close-circle"
              size={22}
              color={
                ingredients.length === 1
                  ? theme.colors.border
                  : theme.colors.danger
              }
            />
          </Pressable>
        </View>
      ))}
      <Button
        label="Ajouter un ingrédient"
        variant="ghost"
        fullWidth={false}
        onPress={() => setIngredients(rows => [...rows, EMPTY_ROW])}
      />

      <Input
        label="Étapes (une par ligne)"
        placeholder={'Chauffez l’huile…\nAjoutez les oignons…'}
        multiline
        value={steps}
        onChangeText={setSteps}
        inputStyle={styles.stepsInput}
      />

      {error !== null ? (
        <Text variant="caption" color={theme.colors.danger} style={styles.error}>
          {error}
        </Text>
      ) : null}

      <Button label="Enregistrer la recette" onPress={handleSave} />
    </AppLayout>
  );
}

const styles = StyleSheet.create({
  label: {
    marginBottom: 8,
    marginTop: 8,
  },
  chipRow: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 8,
    marginBottom: 8,
  },
  inlineRow: {
    flexDirection: 'row',
    gap: 12,
  },
  half: {
    flex: 1,
  },
  ingredientRow: {
    alignItems: 'flex-start',
    flexDirection: 'row',
    gap: 8,
  },
  ingredientField: {
    marginBottom: 8,
  },
  growTall: {
    flex: 2,
  },
  growShort: {
    flex: 1,
  },
  removeButton: {
    paddingTop: 14,
  },
  stepsInput: {
    minHeight: 120,
    textAlignVertical: 'top',
  },
  error: {
    marginBottom: 12,
  },
});
