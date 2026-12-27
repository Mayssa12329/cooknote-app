import { useEffect, useRef, useState } from 'react';
import { StyleSheet, View } from 'react-native';

import { Button, Chip, Input, Text } from '@/components/atoms';
import { PhotoField } from '@/components/molecules/PhotoField';
import { IngredientFields } from '@/components/organisms/IngredientFields';
import type { IngredientRow } from '@/components/organisms/IngredientFields';
import { StepFields } from '@/components/organisms/StepFields';
import type { StepRow } from '@/components/organisms/StepFields';
import { AppLayout } from '@/components/templates';
import type { MyRecipesScreenProps } from '@/navigation/types';
import { useAuthStore } from '@/store/useAuthStore';
import { useRecipesStore, useUserRecipes } from '@/store/useRecipesStore';
import { CATEGORIES, CATEGORY_LABELS, DIFFICULTIES, DIFFICULTY_LABELS } from '@/types/recipe';
import type { Category, Difficulty, RecipeDraft } from '@/types/recipe';
import { validateRecipe } from '@/utils/validators';
import type { RecipeErrors } from '@/utils/validators';

// Accepte "1,5" comme "1.5".
const toNumber = (text: string) => Number(text.replace(',', '.'));

export function RecipeFormScreen({ navigation, route }: MyRecipesScreenProps<'RecipeForm'>) {
  const recipeId = route.params?.recipeId;
  const userId = useAuthStore(state => state.currentUser?.id ?? '');
  const existing = useUserRecipes(userId).find(recipe => recipe.id === recipeId);
  const addRecipe = useRecipesStore(state => state.addRecipe);
  const updateRecipe = useRecipesStore(state => state.updateRecipe);

  // Clés stables pour les lignes ajoutées et supprimées.
  const nextKey = useRef(0);
  const newKey = () => `row-${(nextKey.current += 1)}`;

  const [title, setTitle] = useState(existing?.title ?? '');
  const [category, setCategory] = useState<Category>(existing?.category ?? 'plat');
  const [difficulty, setDifficulty] = useState<Difficulty>(existing?.difficulty ?? 'facile');
  const [duration, setDuration] = useState(existing ? String(existing.durationMin) : '');
  const [servings, setServings] = useState(existing ? String(existing.servings) : '2');
  const [image, setImage] = useState(existing?.image ?? '');
  const [ingredients, setIngredients] = useState<IngredientRow[]>(
    () =>
      existing?.ingredients.map((item, index) => ({
        key: `ingredient-${index}`,
        name: item.name,
        quantity: String(item.quantity),
        unit: item.unit,
      })) ?? [{ key: 'ingredient-0', name: '', quantity: '', unit: '' }],
  );
  const [steps, setSteps] = useState<StepRow[]>(
    () =>
      existing?.steps.map((text, index) => ({ key: `step-${index}`, text })) ?? [
        { key: 'step-0', text: '' },
      ],
  );
  const [errors, setErrors] = useState<RecipeErrors>({});

  useEffect(() => {
    navigation.setOptions({ title: recipeId ? 'Modifier la recette' : 'Nouvelle recette' });
  }, [navigation, recipeId]);

  const save = () => {
    const draft: RecipeDraft = {
      title: title.trim(),
      category,
      difficulty,
      durationMin: toNumber(duration),
      servings: toNumber(servings),
      image,
      ingredients: ingredients.map(row => ({
        name: row.name.trim(),
        quantity: toNumber(row.quantity),
        unit: row.unit.trim(),
      })),
      steps: steps.map(row => row.text.trim()),
    };
    const found = validateRecipe(draft);
    setErrors(found);
    if (Object.keys(found).length > 0) {
      return;
    }
    if (recipeId) {
      updateRecipe(userId, recipeId, draft);
      navigation.replace('RecipeDetail', { recipeId });
    } else {
      const created = addRecipe(userId, draft);
      navigation.replace('RecipeDetail', { recipeId: created.id });
    }
  };

  return (
    <AppLayout scroll keyboardAvoiding>
      <View style={styles.container}>
        <Input label="Titre" value={title} onChangeText={setTitle} error={errors.title} />

        <Text variant="subtitle">Catégorie</Text>
        <View style={styles.chips}>
          {CATEGORIES.map(item => (
            <Chip
              key={item}
              label={CATEGORY_LABELS[item]}
              selected={category === item}
              onPress={() => setCategory(item)}
            />
          ))}
        </View>

        <Text variant="subtitle">Difficulté</Text>
        <View style={styles.chips}>
          {DIFFICULTIES.map(item => (
            <Chip
              key={item}
              label={DIFFICULTY_LABELS[item]}
              selected={difficulty === item}
              onPress={() => setDifficulty(item)}
            />
          ))}
        </View>

        <Input
          label="Durée (minutes)"
          value={duration}
          onChangeText={setDuration}
          keyboardType="number-pad"
          error={errors.durationMin}
        />
        <Input
          label="Nombre de personnes"
          value={servings}
          onChangeText={setServings}
          keyboardType="number-pad"
          error={errors.servings}
        />

        <PhotoField uri={image} onChange={setImage} />
        <IngredientFields
          rows={ingredients}
          onChange={setIngredients}
          onAdd={() =>
            setIngredients([...ingredients, { key: newKey(), name: '', quantity: '', unit: '' }])
          }
          error={errors.ingredients}
        />
        <StepFields
          rows={steps}
          onChange={setSteps}
          onAdd={() => setSteps([...steps, { key: newKey(), text: '' }])}
          error={errors.steps}
        />

        {Object.keys(errors).length > 0 && <Text>Corrigez les erreurs signalées.</Text>}
        <Button label="Enregistrer" onPress={save} />
      </View>
    </AppLayout>
  );
}

const styles = StyleSheet.create({
  container: { gap: 12 },
  chips: { flexDirection: 'row', flexWrap: 'wrap', gap: 8 },
});
