export const CATEGORIES = ['entree', 'plat', 'dessert', 'petit-dejeuner', 'snack'] as const;
export type Category = (typeof CATEGORIES)[number];

export const DIFFICULTIES = ['facile', 'moyen', 'difficile'] as const;
export type Difficulty = (typeof DIFFICULTIES)[number];

// Record<Category, string> : TypeScript signale une erreur si une catégorie n'a pas de libellé.
export const CATEGORY_LABELS: Record<Category, string> = {
  entree: 'Entrées',
  plat: 'Plats',
  dessert: 'Desserts',
  'petit-dejeuner': 'Petit-déjeuner',
  snack: 'Snacks',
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
  image: string;
  ingredients: Ingredient[];
  steps: string[];
}
