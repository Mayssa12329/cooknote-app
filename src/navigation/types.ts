import type {
  CompositeScreenProps,
  NavigatorScreenParams,
} from '@react-navigation/native';
import type { BottomTabScreenProps } from '@react-navigation/bottom-tabs';
import type { NativeStackScreenProps } from '@react-navigation/native-stack';
import type { Category } from '@/types/recipe';

export type AuthStackParamList = {
  Login: undefined;
  Register: undefined;
};

export type DiscoverStackParamList = {
  Discover: undefined;
  Category: { category: Category };
  RecipeDetail: { recipeId: string };
};

export type MyRecipesStackParamList = {
  MyRecipesList: undefined;
  RecipeForm: { recipeId?: string } | undefined;
  RecipeDetail: { recipeId: string };
};

export type ShoppingStackParamList = {
  Shopping: undefined;
};

export type JournalStackParamList = {
  JournalList: undefined;
  JournalNew: { recipeId?: string; photoUri?: string } | undefined;
  JournalDetail: { entryId: string };
};

export type AppTabsParamList = {
  DiscoverTab: NavigatorScreenParams<DiscoverStackParamList>;
  MyRecipesTab: NavigatorScreenParams<MyRecipesStackParamList>;
  ShoppingTab: NavigatorScreenParams<ShoppingStackParamList>;
  JournalTab: NavigatorScreenParams<JournalStackParamList>;
};

export type RootStackParamList = {
  Auth: NavigatorScreenParams<AuthStackParamList>;
  App: NavigatorScreenParams<AppTabsParamList>;
  Profile: undefined;
  Scan: undefined;
  PhotoCapture: undefined;
};

// Props d'un écran placé dans un onglet : donne aussi accès aux onglets et à la racine.
type TabScreenProps<
  List extends Record<string, object | undefined>,
  Name extends keyof List & string,
> = CompositeScreenProps<
  NativeStackScreenProps<List, Name>,
  CompositeScreenProps<
    BottomTabScreenProps<AppTabsParamList>,
    NativeStackScreenProps<RootStackParamList>
  >
>;

export type AuthScreenProps<Name extends keyof AuthStackParamList> =
  NativeStackScreenProps<AuthStackParamList, Name>;
export type DiscoverScreenProps<Name extends keyof DiscoverStackParamList> =
  TabScreenProps<DiscoverStackParamList, Name>;
export type MyRecipesScreenProps<Name extends keyof MyRecipesStackParamList> =
  TabScreenProps<MyRecipesStackParamList, Name>;
export type JournalScreenProps<Name extends keyof JournalStackParamList> =
  TabScreenProps<JournalStackParamList, Name>;
export type RootScreenProps<Name extends keyof RootStackParamList> =
  NativeStackScreenProps<RootStackParamList, Name>;

declare global {
  namespace ReactNavigation {
    interface RootParamList extends RootStackParamList {}
  }
}
