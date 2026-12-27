import { RecipeNotFoundError } from '@/repositories/errors';
import { setSimulateErrors } from '@/repositories/recipeRepository';
import { mmkv } from '@/store/storage';
import { useAuthStore } from '@/store/useAuthStore';
import { useFavoritesStore } from '@/store/useFavoritesStore';
import { useJournalStore } from '@/store/useJournalStore';
import { useRecipesStore } from '@/store/useRecipesStore';
import { useShoppingStore } from '@/store/useShoppingStore';
import { useThemeStore } from '@/store/useThemeStore';
import { scaleQuantity } from '@/utils/scaleQuantity';

beforeEach(() => {
  mmkv.clearAll();
  setSimulateErrors(false);
  useAuthStore.setState({ currentUser: null, status: 'idle', error: null });
  useRecipesStore.setState({
    catalogue: [],
    status: 'idle',
    error: null,
    userRecipesByUser: {},
  });
  useFavoritesStore.setState({ favoritesByUser: {} });
  useShoppingStore.setState({ itemsByUser: {} });
  useJournalStore.setState({ entriesByUser: {} });
  useThemeStore.setState({ mode: 'light' });
});

describe('User Stories CookNote', () => {
  it('US1 — Inscription, hachage du mot de passe, connexion et cloisonnement des comptes', async () => {
    const ok = await useAuthStore.getState().signUp({
      name: 'Mayssa',
      email: 'mayssa@cooknote.fr',
      password: 'password123',
    });
    expect(ok).toBe(true);

    // Le mot de passe n'est jamais stocké en clair dans MMKV
    const storedUsersRaw = mmkv.getString('auth:users') ?? '';
    expect(storedUsersRaw).not.toContain('password123');
    expect(storedUsersRaw).toContain('pbkdf2$');

    // Doublon d'email refusé
    const duplicate = await useAuthStore.getState().signUp({
      name: 'Mayssa 2',
      email: 'mayssa@cooknote.fr',
      password: 'password123',
    });
    expect(duplicate).toBe(false);
    expect(useAuthStore.getState().error).toBeTruthy();

    // Mauvais mot de passe -> erreur générique
    const badLogin = await useAuthStore.getState().signIn({
      email: 'mayssa@cooknote.fr',
      password: 'wrongpassword',
    });
    expect(badLogin).toBe(false);
    expect(useAuthStore.getState().error).toBe('Identifiants incorrects.');

    // Connexion valide
    const goodLogin = await useAuthStore.getState().signIn({
      email: 'mayssa@cooknote.fr',
      password: 'password123',
    });
    expect(goodLogin).toBe(true);
    const userA = useAuthStore.getState().currentUser;
    expect(userA?.name).toBe('Mayssa');

    // Séparation des données entre deux utilisateurs
    useFavoritesStore.getState().toggleFavorite(userA!.id, 'r-001');
    expect(useFavoritesStore.getState().favoritesByUser[userA!.id]).toEqual([
      'r-001',
    ]);
    expect(
      useFavoritesStore.getState().favoritesByUser['autre-utilisateur'] ?? [],
    ).toEqual([]);

    useAuthStore.getState().signOut();
    expect(useAuthStore.getState().currentUser).toBeNull();
  });

  it('US2 — Catalogue asynchrone, erreurs simulées + retry, favoris et recalcul des portions', async () => {
    await useRecipesStore.getState().loadCatalogue();
    expect(useRecipesStore.getState().status).toBe('success');
    expect(useRecipesStore.getState().catalogue).toHaveLength(20);

    // Simulation d'erreur sur la 3e requête puis reprise avec retry()
    setSimulateErrors(true);
    await useRecipesStore.getState().loadCatalogue(); // req 1 -> ok
    await useRecipesStore.getState().loadCatalogue(); // req 2 -> ok
    await useRecipesStore.getState().loadCatalogue(); // req 3 -> SimulatedError
    expect(useRecipesStore.getState().status).toBe('error');
    expect(useRecipesStore.getState().error).toContain('Erreur simulée');

    await useRecipesStore.getState().retry(); // req 4 -> ok
    expect(useRecipesStore.getState().status).toBe('success');

    // Recalcul des quantités selon le nombre de personnes (1 à 8)
    const pasta = useRecipesStore.getState().getRecipeById('u1', 'r-001');
    expect(pasta).not.toBeNull();
    expect(scaleQuantity(200, 2, 6)).toBe(600);

    // Favoris par utilisateur
    useFavoritesStore.getState().toggleFavorite('u1', 'r-001');
    expect(useFavoritesStore.getState().favoritesByUser.u1).toContain('r-001');
    useFavoritesStore.getState().toggleFavorite('u1', 'r-001');
    expect(useFavoritesStore.getState().favoritesByUser.u1).toEqual([]);
  });

  it('US3 — Mes recettes : création, modification et suppression', () => {
    const created = useRecipesStore.getState().addUserRecipe('u1', {
      title: 'Soupe maison',
      category: 'entree',
      difficulty: 'facile',
      durationMin: 25,
      servings: 2,
      image: '',
      ingredients: [{ name: 'Carottes', quantity: 300, unit: 'g' }],
      steps: ['Couper et cuire les carottes.'],
    });
    expect(useRecipesStore.getState().userRecipesByUser.u1).toHaveLength(1);

    useRecipesStore.getState().updateUserRecipe('u1', created.id, {
      title: 'Velouté de carottes',
    });
    expect(
      useRecipesStore.getState().getRecipeById('u1', created.id)?.title,
    ).toBe('Velouté de carottes');

    useRecipesStore.getState().deleteUserRecipe('u1', created.id);
    expect(useRecipesStore.getState().userRecipesByUser.u1).toHaveLength(0);
  });

  it('US4 — Liste de courses : ajout depuis recette, cocher, supprimer cochés et vider', async () => {
    await useRecipesStore.getState().loadCatalogue();
    const recipe = useRecipesStore.getState().getRecipeById('u1', 'r-001')!;

    useShoppingStore.getState().addFromRecipe('u1', recipe, 4);
    const items = useShoppingStore.getState().itemsByUser.u1 ?? [];
    expect(items.length).toBe(recipe.ingredients.length);
    // Quantité doublée (servings 2 -> 4)
    expect(items[0]?.quantity).toBe(recipe.ingredients[0]!.quantity * 2);

    // Cocher le premier article et supprimer les cochés
    useShoppingStore.getState().toggleItem('u1', items[0]!.id);
    expect(
      useShoppingStore.getState().itemsByUser.u1?.filter(i => i.checked),
    ).toHaveLength(1);

    useShoppingStore.getState().removeChecked('u1');
    expect(useShoppingStore.getState().itemsByUser.u1).toHaveLength(
      recipe.ingredients.length - 1,
    );

    useShoppingStore.getState().clearAll('u1');
    expect(useShoppingStore.getState().itemsByUser.u1).toEqual([]);
  });

  it('US5 — Carnet, scan QR (identifiant inconnu) et thème persisté', async () => {
    // Scan QR valide et inconnu via fetchRecipeById
    const valid = await useRecipesStore.getState().fetchRecipeById('u1', 'r-001');
    expect(valid.id).toBe('r-001');
    await expect(
      useRecipesStore.getState().fetchRecipeById('u1', 'r-inconnu'),
    ).rejects.toBeInstanceOf(RecipeNotFoundError);

    // Ajout d'entrées au carnet et suppression
    const entry1 = useJournalStore.getState().addEntry('u1', {
      recipeId: 'r-001',
      recipeTitle: 'Pâtes au thon',
      photoUri: 'file:///documents/photos/plat1.jpg',
      date: '2026-12-27',
      rating: 5,
      comment: 'Très bon !',
    });
    useJournalStore.getState().addEntry('u1', {
      recipeId: 'r-009',
      recipeTitle: 'Mousse au chocolat',
      photoUri: '',
      date: '2026-12-27',
      rating: 3,
      comment: 'Correct',
    });
    expect(useJournalStore.getState().entriesByUser.u1).toHaveLength(2);

    useJournalStore.getState().removeEntry('u1', entry1.id);
    expect(useJournalStore.getState().entriesByUser.u1).toHaveLength(1);

    // Bascule du thème clair / sombre
    expect(useThemeStore.getState().mode).toBe('light');
    useThemeStore.getState().toggle();
    expect(useThemeStore.getState().mode).toBe('dark');
  });
});
