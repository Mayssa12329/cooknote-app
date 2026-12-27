/**
 * Tests unitaires des gardes de type : elles valident les données non fiables
 * (catalogue JSON, contenu restauré depuis MMKV).
 */

import type { Recipe } from '@/types/recipe';

import { isRecipe, parseRecipeList } from '../guards';

const validRecipe: Recipe = {
  id: 'pates-au-thon',
  title: 'Pâtes au thon',
  category: 'plat',
  difficulty: 'facile',
  durationMin: 15,
  servings: 2,
  image: 'pates-au-thon.jpg',
  ingredients: [{ name: 'Pâtes', quantity: 200, unit: 'g' }],
  steps: ['Cuire les pâtes.', 'Mélanger avec le thon.'],
};

describe('isRecipe', () => {
  it('accepte une recette complète', () => {
    expect(isRecipe(validRecipe)).toBe(true);
  });

  it('rejette une valeur qui n’est pas un objet', () => {
    expect(isRecipe(null)).toBe(false);
    expect(isRecipe('recette')).toBe(false);
    expect(isRecipe([])).toBe(false);
  });

  it('rejette les champs invalides', () => {
    expect(isRecipe({ ...validRecipe, durationMin: 0 })).toBe(false);
    expect(isRecipe({ ...validRecipe, category: 'inconnue' })).toBe(false);
    expect(isRecipe({ ...validRecipe, ingredients: [] })).toBe(false);
    expect(isRecipe({ ...validRecipe, steps: [] })).toBe(false);
  });
});

describe('parseRecipeList', () => {
  it('écarte les entrées invalides et conserve les autres', () => {
    const result = parseRecipeList([validRecipe, { id: 'x' }, null]);

    expect(result).toHaveLength(1);
    expect(result[0]?.id).toBe('pates-au-thon');
  });

  it('renvoie une liste vide quand la valeur n’est pas un tableau', () => {
    expect(parseRecipeList('nope')).toEqual([]);
  });
});
