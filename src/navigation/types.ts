/**
 * Types de navigation de l'application.
 *
 * - `AuthStackParamList` : flux public (connexion / inscription) ;
 * - `DiscoverStackParamList` : onglet Découvrir (liste ➜ détail d'une recette) ;
 * - `MyRecipesStackParamList` : onglet Mes recettes (liste ➜ création / détail) ;
 * - `MainTabParamList` : les 4 onglets de la partie privée.
 */

export type AuthStackParamList = {
  SignIn: undefined;
  SignUp: undefined;
};

/** Paramètres communs à tous les écrans de détail d'une recette. */
export type RecipeDetailParams = { recipeId: string };

export type DiscoverStackParamList = {
  Discover: undefined;
  RecipeDetail: RecipeDetailParams;
};

export type MyRecipesStackParamList = {
  MyRecipes: undefined;
  RecipeDetail: RecipeDetailParams;
  RecipeForm: undefined;
};

export type MainTabParamList = {
  Discover: undefined;
  MyRecipes: undefined;
  Shopping: undefined;
  Journal: undefined;
};
