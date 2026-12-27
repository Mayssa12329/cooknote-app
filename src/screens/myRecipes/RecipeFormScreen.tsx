/**
 * Formulaire de création / modification d'une recette personnelle (F7).
 *
 * - Titre, catégorie, difficulté, durée, nombre de personnes
 * - Liste dynamique d'ingrédients et liste dynamique d'étapes
 * - Photo prise à la caméra ou choisie dans la galerie (copiée dans Documents)
 * - Validation : au moins 1 ingrédient et 1 étape, quantités numériques > 0
 */
import React, { useCallback, useState } from 'react';
import {
  Alert,
  Image,
  Linking,
  Pressable,
  StyleSheet,
  View,
} from 'react-native';

import { Button, Chip, Icon, Input, Text } from '@/components/atoms';
import { AppLayout } from '@/components/templates';
import { useTheme } from '@/hooks/useTheme';
import type { MyRecipesScreenProps } from '@/navigation/types';
import { useAuthStore } from '@/store/useAuthStore';
import { useRecipesStore, type RecipeFormValues } from '@/store/useRecipesStore';
import {
  CATEGORIES,
  CATEGORY_LABELS,
  DIFFICULTIES,
  DIFFICULTY_LABELS,
  type Category,
  type Difficulty,
  type Ingredient,
} from '@/types';
import {
  isPermissionError,
  pickPhoto,
  takePhoto,
  type PhotoResult,
} from '@/utils/photoLibrary';

interface IngredientRow {
  name: string;
  quantity: string;
  unit: string;
}

const EMPTY_ROW: IngredientRow = { name: '', quantity: '', unit: '' };

function toNumber(value: string): number | null {
  const parsed = Number(value.replace(',', '.'));
  return Number.isFinite(parsed) ? parsed : null;
}

export function RecipeFormScreen({
  navigation,
  route,
}: MyRecipesScreenProps<'RecipeForm'>) {
  const { theme } = useTheme();
  const userId = useAuthStore(state => state.currentUser?.id ?? '');
  const getRecipeById = useRecipesStore(state => state.getRecipeById);
  const addUserRecipe = useRecipesStore(state => state.addUserRecipe);
  const updateUserRecipe = useRecipesStore(state => state.updateUserRecipe);

  const existingId = route.params?.recipeId;
  const existingRecipe =
    existingId !== undefined ? getRecipeById(userId, existingId) : null;

  const [title, setTitle] = useState(existingRecipe?.title ?? '');
  const [category, setCategory] = useState<Category>(
    existingRecipe?.category ?? 'plat',
  );
  const [difficulty, setDifficulty] = useState<Difficulty>(
    existingRecipe?.difficulty ?? 'facile',
  );
  const [duration, setDuration] = useState(
    existingRecipe ? String(existingRecipe.durationMin) : '',
  );
  const [servings, setServings] = useState(
    existingRecipe ? String(existingRecipe.servings) : '2',
  );
  const [image, setImage] = useState(existingRecipe?.image ?? '');
  const [ingredients, setIngredients] = useState<IngredientRow[]>(
    existingRecipe
      ? existingRecipe.ingredients.map(ing => ({
          name: ing.name,
          quantity: String(ing.quantity),
          unit: ing.unit,
        }))
      : [EMPTY_ROW],
  );
  const [steps, setSteps] = useState<string[]>(
    existingRecipe ? existingRecipe.steps : [''],
  );
  const [error, setError] = useState<string | null>(null);

  const handlePhotoResult = useCallback((result: PhotoResult) => {
    if (result.status === 'success') {
      setImage(result.uri);
      return;
    }
    if (result.status === 'cancelled') {
      return;
    }
    if (isPermissionError(result)) {
      Alert.alert(
        'Permission refusée',
        'Autorisez l’accès à la caméra et aux photos dans les réglages du téléphone.',
        [
          { text: 'Annuler', style: 'cancel' },
          { text: 'Ouvrir les réglages', onPress: () => Linking.openSettings() },
        ],
      );
      return;
    }
    Alert.alert('Photo impossible', result.message);
  }, []);

  const updateIngredient = (index: number, patch: Partial<IngredientRow>) => {
    setIngredients(rows =>
      rows.map((row, i) => (i === index ? { ...row, ...patch } : row)),
    );
  };

  const updateStep = (index: number, text: string) => {
    setSteps(rows => rows.map((row, i) => (i === index ? text : row)));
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
        setError('Chaque ingrédient doit avoir un nom et une quantité > 0.');
        return;
      }
      parsedIngredients.push({ name, quantity, unit: row.unit.trim() });
    }
    if (parsedIngredients.length === 0) {
      setError('Ajoutez au moins un ingrédient.');
      return;
    }

    const parsedSteps = steps
      .map(step => step.trim())
      .filter(step => step.length > 0);
    if (parsedSteps.length === 0) {
      setError('Ajoutez au moins une étape de préparation.');
      return;
    }

    const values: RecipeFormValues = {
      title: trimmedTitle,
      category,
      difficulty,
      durationMin,
      servings: parsedServings,
      image,
      ingredients: parsedIngredients,
      steps: parsedSteps,
    };

    setError(null);
    if (existingRecipe !== null) {
      updateUserRecipe(userId, existingRecipe.id, values);
      navigation.goBack();
      return;
    }

    const created = addUserRecipe(userId, values);
    navigation.replace('RecipeDetail', { recipeId: created.id });
  };

  return (
    <AppLayout
      title={existingRecipe ? 'Modifier la recette' : 'Nouvelle recette'}
      scroll
      keyboardAvoiding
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
          onChangeText={text => {
            setDuration(text);
            setError(null);
          }}
          containerStyle={styles.half}
        />
        <Input
          label="Personnes"
          placeholder="2"
          keyboardType="numeric"
          value={servings}
          onChangeText={text => {
            setServings(text);
            setError(null);
          }}
          containerStyle={styles.half}
        />
      </View>

      <Text variant="caption" muted style={styles.label}>
        Photo
      </Text>
      {image.length > 0 ? (
        <Image
          source={{ uri: image }}
          style={[styles.preview, { borderRadius: theme.radii.md }]}
        />
      ) : null}
      <View style={styles.photoActions}>
        <View style={styles.half}>
          <Button
            label="Caméra"
            variant="secondary"
            onPress={async () => handlePhotoResult(await takePhoto())}
          />
        </View>
        <View style={styles.half}>
          <Button
            label="Galerie"
            variant="secondary"
            onPress={async () => handlePhotoResult(await pickPhoto())}
          />
        </View>
      </View>

      <Text variant="subtitle" style={styles.sectionTitle}>
        Ingrédients
      </Text>
      {ingredients.map((row, index) => (
        <View key={`ing-${index}`} style={styles.dynamicRow}>
          <Input
            placeholder="Ingrédient"
            value={row.name}
            onChangeText={text => updateIngredient(index, { name: text })}
            containerStyle={styles.ingName}
          />
          <Input
            placeholder="Qté"
            keyboardType="numeric"
            value={row.quantity}
            onChangeText={text => updateIngredient(index, { quantity: text })}
            containerStyle={styles.ingQty}
          />
          <Input
            placeholder="Unité"
            value={row.unit}
            onChangeText={text => updateIngredient(index, { unit: text })}
            containerStyle={styles.ingUnit}
          />
          {ingredients.length > 1 ? (
            <Pressable
              accessibilityLabel="Supprimer l'ingrédient"
              onPress={() =>
                setIngredients(rows => rows.filter((_, i) => i !== index))
              }
              style={styles.removeBtn}
            >
              <Icon name="trash-outline" size={20} color={theme.colors.danger} />
            </Pressable>
          ) : null}
        </View>
      ))}
      <Button
        label="Ajouter un ingrédient"
        variant="secondary"
        onPress={() => setIngredients(rows => [...rows, EMPTY_ROW])}
      />

      <Text variant="subtitle" style={styles.sectionTitle}>
        Étapes
      </Text>
      {steps.map((step, index) => (
        <View key={`step-${index}`} style={styles.dynamicRow}>
          <Input
            placeholder={`Étape ${index + 1}`}
            value={step}
            onChangeText={text => updateStep(index, text)}
            containerStyle={styles.flex}
          />
          {steps.length > 1 ? (
            <Pressable
              accessibilityLabel="Supprimer l'étape"
              onPress={() => setSteps(rows => rows.filter((_, i) => i !== index))}
              style={styles.removeBtn}
            >
              <Icon name="trash-outline" size={20} color={theme.colors.danger} />
            </Pressable>
          ) : null}
        </View>
      ))}
      <Button
        label="Ajouter une étape"
        variant="secondary"
        onPress={() => setSteps(rows => [...rows, ''])}
      />

      {error !== null ? (
        <Text variant="caption" color={theme.colors.danger} style={styles.error}>
          {error}
        </Text>
      ) : null}

      <View style={styles.saveWrapper}>
        <Button
          label={existingRecipe ? 'Enregistrer les modifications' : 'Enregistrer'}
          onPress={handleSave}
        />
      </View>
    </AppLayout>
  );
}

const styles = StyleSheet.create({
  label: {
    marginBottom: 6,
  },
  chipRow: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 8,
    marginBottom: 14,
  },
  inlineRow: {
    flexDirection: 'row',
    gap: 10,
  },
  half: {
    flex: 1,
  },
  flex: {
    flex: 1,
  },
  preview: {
    width: '100%',
    height: 160,
    marginBottom: 10,
  },
  photoActions: {
    flexDirection: 'row',
    gap: 10,
    marginBottom: 14,
  },
  sectionTitle: {
    marginTop: 12,
    marginBottom: 8,
  },
  dynamicRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
  },
  ingName: {
    flex: 2,
  },
  ingQty: {
    flex: 1,
  },
  ingUnit: {
    flex: 1,
  },
  removeBtn: {
    paddingBottom: 12,
  },
  error: {
    marginTop: 12,
  },
  saveWrapper: {
    marginTop: 16,
    marginBottom: 24,
  },
});
