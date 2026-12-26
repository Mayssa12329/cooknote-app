/**
 * Types métier liés aux recettes (catalogue intégré et recettes personnelles).
 * Les valeurs de `Category` et `Difficulty` sont volontairement des unions
 * littérales : toute valeur inconnue est rejetée à la compilation.
 */

export type Category = 'entrée' | 'plat' | 'dessert' | 'boisson' | 'snack';

export type Difficulty = 'facile' | 'moyen' | 'difficile';

export const CATEGORIES: readonly Category[] = [
  'entrée',
  'plat',
  'dessert',
  'boisson',
  'snack',
];

export const DIFFICULTIES: readonly Difficulty[] = [
  'facile',
  'moyen',
  'difficile',
];

export interface Ingredient {
  name: string;
  quantity: number;
  unit: string;
}

export interface Recipe {
  id: string;
  title: string;
  category: Category;
  difficulty: Difficulty;
  durationMin: number;
  servings: number;
  /** Nom de fichier du catalogue (ex. "pates-thon.jpg") ou URI locale persistée. */
  image: string;
  ingredients: Ingredient[];
  steps: string[];
  /** `true` si la recette a été créée par l'utilisateur, `false` si elle vient du catalogue. */
  isUserRecipe?: boolean;
}

/** Recette sans identifiant : utilisé par le formulaire de création (Omit<Recipe, 'id'>). */
export type RecipeDraft = Omit<Recipe, 'id'>;

/** Critères de filtrage de la recherche. */
export interface RecipeFilters {
  difficulty: Difficulty | null;
  maxDuration: number | null;
}
