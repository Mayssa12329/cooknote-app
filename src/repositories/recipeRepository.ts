// Seul point d'accès au catalogue. Les écrans passent par les stores, jamais par le JSON.
import { isRecipe } from '@/utils/guards';
import type { Category, Recipe } from '@/types/recipe';
import data from '../../assets/data/recipes.json';
import { RecipeNotFoundError, SimulatedError } from './errors';

const MIN_DELAY_MS = 300;
const MAX_DELAY_MS = 800;

let simulateErrors = false;
let requestCount = 0;

export function setSimulateErrors(enabled: boolean): void {
  simulateErrors = enabled;
  requestCount = 0;
}

export function isSimulateErrorsEnabled(): boolean {
  return simulateErrors;
}

// Le JSON est considéré comme inconnu tant que isRecipe ne l'a pas vérifié.
function loadCatalogue(): Recipe[] {
  const items: unknown[] = data;
  return items.filter(isRecipe);
}

const catalogue = loadCatalogue();

// Imite une vraie source de données : délai, et 1 échec sur 3 si le réglage est activé.
function request<T>(read: () => T): Promise<T> {
  requestCount += 1;
  const mustFail = simulateErrors && requestCount % 3 === 0;
  const delay = MIN_DELAY_MS + Math.random() * (MAX_DELAY_MS - MIN_DELAY_MS);

  return new Promise((resolve, reject) => {
    setTimeout(() => {
      if (mustFail) {
        reject(new SimulatedError());
        return;
      }
      try {
        resolve(read());
      } catch (error) {
        reject(error);
      }
    }, delay);
  });
}

// "Pâtes" et "pates" doivent donner le même résultat.
function normalize(text: string): string {
  return text
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .toLowerCase()
    .trim();
}

export function getAll(): Promise<Recipe[]> {
  return request(() => [...catalogue]);
}

export function getById(id: string): Promise<Recipe> {
  return request(() => {
    const recipe = catalogue.find(item => item.id === id);
    if (!recipe) {
      throw new RecipeNotFoundError(id);
    }
    return recipe;
  });
}

export function getByCategory(category: Category): Promise<Recipe[]> {
  return request(() => catalogue.filter(item => item.category === category));
}

export function search(text: string): Promise<Recipe[]> {
  return request(() => {
    const query = normalize(text);
    return catalogue.filter(
      item =>
        normalize(item.title).includes(query) ||
        item.ingredients.some(ingredient =>
          normalize(ingredient.name).includes(query),
        ),
    );
  });
}

export function getRandom(): Promise<Recipe> {
  return request(() => {
    const recipe = catalogue[Math.floor(Math.random() * catalogue.length)];
    if (!recipe) {
      throw new Error('Le catalogue est vide.');
    }
    return recipe;
  });
}
