/**
 * Pile de l'onglet Découvrir : liste du catalogue ➜ détail d'une recette.
 */
import { createNativeStackNavigator } from '@react-navigation/native-stack';
import React from 'react';

import { DiscoverScreen, RecipeDetailScreen } from '@/screens';

import type { DiscoverStackParamList } from './types';

const Stack = createNativeStackNavigator<DiscoverStackParamList>();

export function DiscoverStack() {
  return (
    <Stack.Navigator screenOptions={{ headerShown: false }}>
      <Stack.Screen name="Discover" component={DiscoverScreen} />
      <Stack.Screen name="RecipeDetail" component={RecipeDetailScreen} />
    </Stack.Navigator>
  );
}
