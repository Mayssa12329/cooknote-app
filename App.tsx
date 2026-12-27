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
 * Le bootsplash reste affiché tant que les stores persistés ne sont pas
 * réhydratés (D8/G2) : on évite un clignotement de l'écran de connexion.
 *
 * @format
 */
import {
  DarkTheme,
  DefaultTheme,
  NavigationContainer,
  type Theme as NavigationTheme,
} from '@react-navigation/native';
import React, { useEffect } from 'react';
import BootSplash from 'react-native-bootsplash';
import { SafeAreaProvider } from 'react-native-safe-area-context';

import { useHydration } from '@/hooks/useHydration';
import { useTheme } from '@/hooks/useTheme';
import { RootNavigator } from '@/navigation/RootNavigator';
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
  const hydrated = useHydration();

  useEffect(() => {
    if (hydrated) {
      // Les données sont prêtes : on peut retirer le bootsplash en douceur.
      BootSplash.hide({ fade: true });
    }
  }, [hydrated]);

  return (
    <SafeAreaProvider>
      <ThemeProvider>
        {hydrated ? <AppNavigation /> : null}
      </ThemeProvider>
    </SafeAreaProvider>
  );
}

export default App;
