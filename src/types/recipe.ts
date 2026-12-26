/**
 * Types métier liés aux recettes (catalogue intégré et recettes personnelles).
 *
 * Les valeurs de `Category` et `Difficulty` sont des unions littérales alignées
 * sur `assets/data/recipes.json` : toute valeur inconnue est rejetée à la
 * compilation, et le garde `isRecipe` (src/utils/guards.ts) valide les données
 * au chargement.
 */

export const CATEGORIES = [
  'entree',
  'plat',
  'dessert',
  'petit-dejeuner',
  'snack',
] as const;

export type Category = (typeof CATEGORIES)[number];

export const DIFFICULTIES = ['facile', 'moyen', 'difficile'] as const;

export type Difficulty = (typeof DIFFICULTIES)[number];

/**
 * Libellés affichés. Le type `Record<Category, string>` force à couvrir toutes
 * les catégories : ajouter une catégorie sans son libellé est une erreur.
 */
export const CATEGORY_LABELS: Record<Category, string> = {
  entree: 'Entrées',
  plat: 'Plats',
  dessert: 'Desserts',
  'petit-dejeuner': 'Petit-déjeuner',
  snack: 'Snacks',
};

export const DIFFICULTY_LABELS: Record<Difficulty, string> = {
  facile: 'Facile',
  moyen: 'Moyen',
  difficile: 'Difficile',
};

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
  /** Nom de fichier du catalogue (ex. "pates-au-thon.jpg") ou URI locale persistée. */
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
  category: Category | null;
  difficulty: Difficulty | null;
  maxDuration: number | null;
}
