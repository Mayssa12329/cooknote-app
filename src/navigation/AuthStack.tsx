/**
 * Pile de navigation pour les écrans d'authentification (non connecté).
 */
import { createNativeStackNavigator } from '@react-navigation/native-stack';
import React from 'react';

import { SignInScreen, SignUpScreen } from '@/screens';

import type { AuthStackParamList } from './types';

const Stack = createNativeStackNavigator<AuthStackParamList>();

export function AuthStack() {
  return (
    <Stack.Navigator initialRouteName="SignIn" screenOptions={{ headerShown: false }}>
      <Stack.Screen name="SignIn" component={SignInScreen} />
      <Stack.Screen name="SignUp" component={SignUpScreen} />
    </Stack.Navigator>
  );
}
