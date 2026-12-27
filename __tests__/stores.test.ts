import { useFavoritesStore } from '@/store/useFavoritesStore';
import { useRecipesStore } from '@/store/useRecipesStore';
import type { RecipeDraft } from '@/types/recipe';

const draft: RecipeDraft = {
  title: 'Ma recette',
  category: 'plat',
  difficulty: 'facile',
  durationMin: 10,
  servings: 2,
  image: '',
  ingredients: [{ name: 'Riz', quantity: 100, unit: 'g' }],
  steps: ['Cuire.'],
};

test('les favoris sont séparés par utilisateur', () => {
  useFavoritesStore.getState().toggleFavorite('a', 'r-001');
  expect(useFavoritesStore.getState().idsByUser.a).toEqual(['r-001']);
  expect(useFavoritesStore.getState().idsByUser.b).toBeUndefined();
  useFavoritesStore.getState().toggleFavorite('a', 'r-001');
  expect(useFavoritesStore.getState().idsByUser.a).toEqual([]);
});

test('crée, modifie et supprime une recette personnelle', () => {
  const { addRecipe, updateRecipe, deleteRecipe } = useRecipesStore.getState();
  const created = addRecipe('a', draft);
  updateRecipe('a', created.id, { ...draft, title: 'Modifiée' });
  expect(useRecipesStore.getState().userRecipesByUser.a?.[0]?.title).toBe('Modifiée');
  deleteRecipe('a', created.id);
  expect(useRecipesStore.getState().userRecipesByUser.a).toEqual([]);
});

test('charge le catalogue', async () => {
  await useRecipesStore.getState().loadCatalogue();
  expect(useRecipesStore.getState().status).toBe('success');
  expect(useRecipesStore.getState().catalogue).toHaveLength(20);
});
