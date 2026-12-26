/**
 * Types de navigation de l'application.
 * `RootStackParamList` décrit les deux grands états : authentifié ou non.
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
  Profile: undefined;
};
