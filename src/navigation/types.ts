/**
 * Types de navigation de l'application.
 * `AuthStackParamList` décrit le flux public (authentification) et
 * `MainTabParamList` le flux privé (les 4 onglets de la partie connectée).
 */
export type AuthStackParamList = {
  SignIn: undefined;
  SignUp: undefined;
};

export type MainTabParamList = {
  Discover: undefined;
  MyRecipes: undefined;
  Shopping: undefined;
  Journal: undefined;
};
