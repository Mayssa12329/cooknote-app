import { createNativeStackNavigator } from '@react-navigation/native-stack';
import { RecipeDetailScreen } from '@/screens/discover/RecipeDetailScreen';
import { MyRecipesScreen } from '@/screens/myRecipes/MyRecipesScreen';
import { RecipeFormScreen } from '@/screens/myRecipes/RecipeFormScreen';
import type { MyRecipesStackParamList } from './types';

const Stack = createNativeStackNavigator<MyRecipesStackParamList>();

export function MyRecipesStack() {
  return (
    <Stack.Navigator screenOptions={{ headerShown: false }}>
      <Stack.Screen name="MyRecipesList" component={MyRecipesScreen} />
      <Stack.Screen name="RecipeForm" component={RecipeFormScreen} />
      <Stack.Screen name="RecipeDetail" component={RecipeDetailScreen} />
    </Stack.Navigator>
  );
}
