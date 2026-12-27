/**
 * Dépôt du catalogue de recettes.
 *
 * Le catalogue est un fichier JSON embarqué (`assets/data/recipes.json`),
 * validé une seule fois au premier accès puis mis en cache. Aucun accès réseau :
 * l'application est 100 % hors ligne.
 *
 * Les écrans ne l'appellent jamais directement : ils passent par le store
 * Zustand `useRecipeStore` (architecture écran ➜ store ➜ repository).
 */
import catalogueData from '../../assets/data/recipes.json';
import type { Recipe } from '@/types';
import { parseRecipeList } from '@/utils/guards';

/** Catalogue validé, calculé une seule fois puis conservé en mémoire. */
let catalogue: Recipe[] | null = null;

export const recipeRepository = {
  /** Renvoie tout le catalogue embarqué (entrées invalides écartées). */
  getAll(): Recipe[] {
    if (catalogue === null) {
      catalogue = parseRecipeList(catalogueData as unknown);
    }
    return catalogue;
  },

  /** Renvoie une recette du catalogue par identifiant, ou `null` si absente. */
  getById(id: string): Recipe | null {
    return this.getAll().find(recipe => recipe.id === id) ?? null;
  },
};
