import type { RecipeDraft } from '@/types/recipe';

export const MIN_PASSWORD_LENGTH = 8;

export function isValidEmail(email: string): boolean {
  return /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email.trim());
}

export interface RegistrationValues {
  name: string;
  email: string;
  password: string;
  confirmation: string;
}

export type RegistrationErrors = Partial<Record<keyof RegistrationValues, string>>;

export function validateRegistration(values: RegistrationValues): RegistrationErrors {
  const errors: RegistrationErrors = {};
  if (values.name.trim().length < 2) {
    errors.name = 'Le nom doit contenir au moins 2 caractères.';
  }
  if (!isValidEmail(values.email)) {
    errors.email = 'Veuillez saisir une adresse e-mail valide.';
  }
  if (values.password.length < MIN_PASSWORD_LENGTH) {
    errors.password = `Le mot de passe doit contenir au moins ${MIN_PASSWORD_LENGTH} caractères.`;
  }
  if (values.confirmation !== values.password || values.confirmation === '') {
    errors.confirmation = 'Les deux mots de passe ne correspondent pas.';
  }
  return errors;
}

export type RecipeErrors = Partial<
  Record<'title' | 'durationMin' | 'servings' | 'ingredients' | 'steps', string>
>;

function isPositive(value: number): boolean {
  return Number.isFinite(value) && value > 0;
}

export function validateRecipe(recipe: RecipeDraft): RecipeErrors {
  const errors: RecipeErrors = {};
  if (recipe.title.trim() === '') {
    errors.title = 'Le titre est obligatoire.';
  }
  if (!isPositive(recipe.durationMin)) {
    errors.durationMin = 'La durée doit être un nombre supérieur à 0.';
  }
  if (!isPositive(recipe.servings)) {
    errors.servings = 'Le nombre de personnes doit être supérieur à 0.';
  }
  if (recipe.ingredients.length === 0) {
    errors.ingredients = 'Ajoutez au moins un ingrédient.';
  } else if (
    recipe.ingredients.some((item) => item.name.trim() === '' || !isPositive(item.quantity))
  ) {
    errors.ingredients = 'Chaque ingrédient doit avoir un nom et une quantité supérieure à 0.';
  }
  if (recipe.steps.length === 0 || recipe.steps.some((step) => step.trim() === '')) {
    errors.steps = 'Ajoutez au moins une étape, sans ligne vide.';
  }
  return errors;
}
