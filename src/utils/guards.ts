/**
 * Gardes de type (type guards) pour les données non fiables.
 *
 * Le catalogue est un fichier JSON embarqué : rien ne garantit à la compilation
 * qu'il respecte le type `Recipe`. Ces gardes valident le contenu au chargement,
 * ce qui permet d'écarter proprement une entrée corrompue plutôt que de laisser
 * une donnée invalide se propager dans l'application.
 */
import {
  CATEGORIES,
  DIFFICULTIES,
  type Category,
  type Difficulty,
  type Ingredient,
  type Recipe,
} from '@/types/recipe';

function isRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === 'object' && value !== null && !Array.isArray(value);
}

function isNonEmptyString(value: unknown): value is string {
  return typeof value === 'string' && value.trim().length > 0;
}

function isPositiveNumber(value: unknown): value is number {
  return typeof value === 'number' && Number.isFinite(value) && value > 0;
}

export function isCategory(value: unknown): value is Category {
  return CATEGORIES.some(category => category === value);
}

export function isDifficulty(value: unknown): value is Difficulty {
  return DIFFICULTIES.some(difficulty => difficulty === value);
}

export function isIngredient(value: unknown): value is Ingredient {
  return (
    isRecord(value) &&
    isNonEmptyString(value.name) &&
    isPositiveNumber(value.quantity) &&
    typeof value.unit === 'string'
  );
}

export function isRecipe(value: unknown): value is Recipe {
  return (
    isRecord(value) &&
    isNonEmptyString(value.id) &&
    isNonEmptyString(value.title) &&
    isCategory(value.category) &&
    isDifficulty(value.difficulty) &&
    isPositiveNumber(value.durationMin) &&
    isPositiveNumber(value.servings) &&
    typeof value.image === 'string' &&
    Array.isArray(value.ingredients) &&
    value.ingredients.length > 0 &&
    value.ingredients.every(isIngredient) &&
    Array.isArray(value.steps) &&
    value.steps.length > 0 &&
    value.steps.every(isNonEmptyString)
  );
}

/** Valide une liste de recettes et écarte les entrées invalides. */
export function parseRecipeList(value: unknown): Recipe[] {
  if (!Array.isArray(value)) {
    return [];
  }
  return value.filter(isRecipe);
}
