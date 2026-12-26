/**
 * Point d'entrée de l'application CookNote.
 *
 * Ordre d'imbrication des fournisseurs :
 *   SafeAreaProvider ➜ ThemeProvider ➜ NavigationContainer ➜ RootNavigator
 *
 * - `SafeAreaProvider` fournit les marges des encoches / barres système ;
 * - `ThemeProvider` expose le thème clair ou sombre (persisté dans MMKV) ;
 * - `NavigationContainer` porte la navigation React Navigation.
 *
 * @format
 */
import {
  DarkTheme,
  DefaultTheme,
  NavigationContainer,
  type Theme as NavigationTheme,
} from '@react-navigation/native';
import React from 'react';
import { SafeAreaProvider } from 'react-native-safe-area-context';

import { useTheme } from '@/hooks/useTheme';
import { RootNavigator } from '@/navigation';
import { ThemeProvider } from '@/theme/ThemeContext';

/** Relie le thème de l'application au thème de React Navigation. */
function AppNavigation() {
  const { theme } = useTheme();
  const base = theme.isDark ? DarkTheme : DefaultTheme;

  const navigationTheme: NavigationTheme = {
    ...base,
    colors: {
      ...base.colors,
      background: theme.colors.background,
      card: theme.colors.card,
      text: theme.colors.text,
      border: theme.colors.border,
      primary: theme.colors.primary,
    },
  };

  return (
    <NavigationContainer theme={navigationTheme}>
      <RootNavigator />
    </NavigationContainer>
  );
}

function App() {
  return (
    <SafeAreaProvider>
      <ThemeProvider>
        <AppNavigation />
      </ThemeProvider>
    </SafeAreaProvider>
  );
}

export default App;
