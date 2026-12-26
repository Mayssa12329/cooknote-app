/**
 * Pile de l'onglet Mes recettes : liste ➜ création / détail d'une recette.
 */
import { createNativeStackNavigator } from '@react-navigation/native-stack';
import React from 'react';

import {
  MyRecipesScreen,
  RecipeDetailScreen,
  RecipeFormScreen,
} from '@/screens';

import type { MyRecipesStackParamList } from './types';

const Stack = createNativeStackNavigator<MyRecipesStackParamList>();

export function MyRecipesStack() {
  return (
    <Stack.Navigator screenOptions={{ headerShown: false }}>
      <Stack.Screen name="MyRecipes" component={MyRecipesScreen} />
      <Stack.Screen name="RecipeDetail" component={RecipeDetailScreen} />
      <Stack.Screen name="RecipeForm" component={RecipeFormScreen} />
    </Stack.Navigator>
  );
}
