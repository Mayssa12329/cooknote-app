/**
 * Barre d'onglets de la partie privée (application connectée).
 *
 * Conformément à l'énoncé (partie 4.2 « Partie privée — 4 onglets »), la partie
 * privée compte quatre onglets : Découvrir, Mes recettes, Courses et Carnet.
 * Le Profil n'est PAS un onglet : il est accessible depuis l'en-tête, où se
 * trouve aussi le bouton de déconnexion (`LogoutButton`).
 *
 * Les quatre onglets sont pleinement branchés : Découvrir et Mes recettes sur
 * le catalogue (`DiscoverStack`, `MyRecipesStack`), Courses sur `ShoppingScreen`
 * et Carnet sur `JournalStack`.
 */
import { createBottomTabNavigator } from '@react-navigation/bottom-tabs';
import React from 'react';
import { StyleSheet } from 'react-native';

import { Icon, type IconName } from '@/components/atoms';
import { useTheme } from '@/hooks/useTheme';
import { ShoppingScreen } from '@/screens';

import { DiscoverStack } from './DiscoverStack';
import { JournalStack } from './JournalStack';
import { MyRecipesStack } from './MyRecipesStack';
import type { MainTabParamList } from './types';

const Tab = createBottomTabNavigator<MainTabParamList>();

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
        component={DiscoverStack}
        options={{
          title: 'Découvrir',
          tabBarIcon: tabBarIcon('compass-outline', 'compass'),
        }}
      />
      <Tab.Screen
        name="MyRecipes"
        component={MyRecipesStack}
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
        component={JournalStack}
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
