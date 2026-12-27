import { RecipeNotFoundError, SimulatedError } from '@/repositories/errors';
import {
  getAll,
  getByCategory,
  getById,
  getRandom,
  search,
  setSimulateErrors,
} from '@/repositories/recipeRepository';

afterEach(() => setSimulateErrors(false));

test('getAll renvoie les 20 recettes', async () => {
  expect(await getAll()).toHaveLength(20);
});

test('getById trouve une recette', async () => {
  expect((await getById('r-001')).title).toBe('Pâtes au thon');
});

test('getById signale un identifiant inconnu', async () => {
  await expect(getById('r-999')).rejects.toBeInstanceOf(RecipeNotFoundError);
});

test('getByCategory filtre par catégorie', async () => {
  const desserts = await getByCategory('dessert');
  expect(desserts.length).toBeGreaterThan(0);
  expect(desserts.every(recipe => recipe.category === 'dessert')).toBe(true);
});

test('search cherche dans le titre et les ingrédients, sans les accents', async () => {
  const titles = (await search('pates')).map(recipe => recipe.title);
  expect(titles).toContain('Pâtes au thon');
  const ids = (await search('tahin')).map(recipe => recipe.title);
  expect(ids).toEqual(['Houmous']);
});

test('getRandom renvoie une recette', async () => {
  expect((await getRandom()).id).toMatch(/^r-/);
});

test('avec les erreurs simulées, la 3e requête échoue', async () => {
  setSimulateErrors(true);
  await getAll();
  await getAll();
  await expect(getAll()).rejects.toBeInstanceOf(SimulatedError);
});
