export class RecipeNotFoundError extends Error {
  readonly recipeId: string;

  constructor(recipeId: string) {
    super(`Recette introuvable : ${recipeId}`);
    this.name = 'RecipeNotFoundError';
    this.recipeId = recipeId;
  }
}

export class SimulatedError extends Error {
  constructor() {
    super('Erreur simulée. Veuillez réessayer.');
    this.name = 'SimulatedError';
  }
}
