import { validateRecipe, validateRegistration } from '@/utils/validators';

test('accepte une inscription correcte', () => {
  const values = {
    name: 'Emna',
    email: 'emna@example.com',
    password: 'motdepasse',
    confirmation: 'motdepasse',
  };
  expect(validateRegistration(values)).toEqual({});
});

test('signale chaque champ d’une inscription incorrecte', () => {
  const errors = validateRegistration({
    name: '',
    email: 'emna',
    password: '123',
    confirmation: '456',
  });
  expect(Object.keys(errors)).toEqual(['name', 'email', 'password', 'confirmation']);
});

test('exige au moins un ingrédient, une étape et des quantités positives', () => {
  const recipe = {
    title: 'Test',
    category: 'plat' as const,
    difficulty: 'facile' as const,
    durationMin: 10,
    servings: 2,
    image: '',
    ingredients: [{ name: 'Riz', quantity: 0, unit: 'g' }],
    steps: [],
  };
  expect(Object.keys(validateRecipe(recipe))).toEqual(['ingredients', 'steps']);
});
