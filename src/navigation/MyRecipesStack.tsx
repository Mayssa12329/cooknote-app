import { createNativeStackNavigator } from '@react-navigation/native-stack';
import { RecipeDetailScreen } from '@/screens/discover/RecipeDetailScreen';
import { MyRecipesScreen } from '@/screens/myRecipes/MyRecipesScreen';
import { RecipeFormScreen } from '@/screens/myRecipes/RecipeFormScreen';
import { profileHeaderOptions } from './ProfileButton';
import type { MyRecipesStackParamList } from './types';

const Stack = createNativeStackNavigator<MyRecipesStackParamList>();

export function MyRecipesStack() {
  return (
    <Stack.Navigator>
      <Stack.Screen
        name="MyRecipesList"
        component={MyRecipesScreen}
        options={{ title: 'Mes recettes', ...profileHeaderOptions }}
      />
      <Stack.Screen
        name="RecipeForm"
        component={RecipeFormScreen}
        options={{ title: 'Formulaire' }}
      />
      <Stack.Screen
        name="RecipeDetail"
        component={RecipeDetailScreen}
        options={{ title: 'Recette' }}
      />
    </Stack.Navigator>
  );
}
