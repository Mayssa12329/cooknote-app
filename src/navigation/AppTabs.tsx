/**
 * Barre d'onglets de la partie privée (application connectée).
 *
 * Conformément à l'énoncé (partie 4.2 « Partie privée — 4 onglets »), la partie
 * privée compte quatre onglets : Découvrir, Mes recettes, Courses et Carnet.
 * Le Profil n'est PAS un onglet : il est accessible depuis l'en-tête, où se
 * trouve aussi le bouton de déconnexion (`LogoutButton`).
 *
 * ⚠️ Coquille provisoire : chaque onglet n'affiche qu'un texte d'attente. Les
 * Stacks imbriqués (Découvrir → Catégorie → Détail, etc.) et le contenu réel
 * seront complétés dans les semaines suivantes.
 */
import { createBottomTabNavigator } from '@react-navigation/bottom-tabs';
import React from 'react';
import { StyleSheet } from 'react-native';

import { Icon, Text, type IconName } from '@/components/atoms';
import { LogoutButton } from '@/components/molecules';
import { AppLayout } from '@/components/templates';
import { useTheme } from '@/hooks/useTheme';

import type { MainTabParamList } from './types';

const Tab = createBottomTabNavigator<MainTabParamList>();

/**
 * Construit l'écran d'attente d'un onglet. La fabrique est appelée au niveau du
 * module (jamais pendant le rendu) : l'identité du composant reste donc stable
 * et React Navigation ne le remonte pas à chaque rafraîchissement.
 */
function createPlaceholderScreen(
  title: string,
  hint: string,
): React.ComponentType {
  return function PlaceholderScreen() {
    return (
      <AppLayout title={title} headerRight={<LogoutButton />}>
        <Text variant="body" muted center>
          {hint}
        </Text>
      </AppLayout>
    );
  };
}

/** Icône d'onglet : variante pleine quand l'onglet est actif, contour sinon. */
function tabBarIcon(inactive: IconName, active: IconName) {
  return function TabBarIcon({
    focused,
    color,
  }: {
    focused: boolean;
    color: string;
  }) {
    return <Icon name={focused ? active : inactive} size={24} color={color} />;
  };
}

const DiscoverScreen = createPlaceholderScreen(
  'Découvrir',
  'Le catalogue de recettes arrivera ici.',
);
const MyRecipesScreen = createPlaceholderScreen(
  'Mes recettes',
  'Favoris et recettes créées.',
);
const ShoppingScreen = createPlaceholderScreen(
  'Courses',
  'Votre liste de courses.',
);
const JournalScreen = createPlaceholderScreen(
  'Carnet',
  'Les plats que vous avez réalisés.',
);

export function AppTabs() {
  const { theme } = useTheme();

  return (
    <Tab.Navigator
      screenOptions={{
        headerShown: false,
        tabBarActiveTintColor: theme.colors.primary,
        tabBarInactiveTintColor: theme.colors.textMuted,
        tabBarStyle: {
          backgroundColor: theme.colors.card,
          borderTopColor: theme.colors.border,
          paddingTop: 6,
        },
        tabBarLabelStyle: styles.tabLabel,
      }}
    >
      <Tab.Screen
        name="Discover"
        component={DiscoverScreen}
        options={{
          title: 'Découvrir',
          tabBarIcon: tabBarIcon('compass-outline', 'compass'),
        }}
      />
      <Tab.Screen
        name="MyRecipes"
        component={MyRecipesScreen}
        options={{
          title: 'Recettes',
          tabBarIcon: tabBarIcon('restaurant-outline', 'restaurant'),
        }}
      />
      <Tab.Screen
        name="Shopping"
        component={ShoppingScreen}
        options={{
          title: 'Courses',
          tabBarIcon: tabBarIcon('cart-outline', 'cart'),
        }}
      />
      <Tab.Screen
        name="Journal"
        component={JournalScreen}
        options={{
          title: 'Carnet',
          tabBarIcon: tabBarIcon('journal-outline', 'journal'),
        }}
      />
    </Tab.Navigator>
  );
}

const styles = StyleSheet.create({
  tabLabel: {
    fontSize: 12,
    fontWeight: '600',
  },
});
