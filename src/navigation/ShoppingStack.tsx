/**
 * Pile de l'onglet Courses.
 *
 * L'écran Courses est unique, mais on conserve une pile pour rester homogène
 * avec les autres onglets. L'en-tête natif est masqué : c'est `AppLayout` qui
 * dessine l'en-tête, avec l'accès au Profil (`ProfileButton`).
 */
import { createNativeStackNavigator } from '@react-navigation/native-stack';
import React from 'react';

import { ShoppingScreen } from '@/screens/shopping/ShoppingScreen';

import type { ShoppingStackParamList } from './types';

const Stack = createNativeStackNavigator<ShoppingStackParamList>();

export function ShoppingStack() {
  return (
    <Stack.Navigator screenOptions={{ headerShown: false }}>
      <Stack.Screen name="Shopping" component={ShoppingScreen} />
    </Stack.Navigator>
  );
}
