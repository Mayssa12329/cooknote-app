/**
 * Barre d'onglets de la partie privée (E2) : Découvrir, Mes recettes, Courses
 * et Carnet. Le Profil n'est PAS un onglet : il s'ouvre depuis l'en-tête
 * (`ProfileButton`), comme le prévoit l'énoncé.
 *
 * Structure de navigation héritée d'Emna ; habillage (thème + icônes vectorielles)
 * aligné sur le socle de Mayssa.
 */
import { createBottomTabNavigator } from '@react-navigation/bottom-tabs';
import React from 'react';
import { StyleSheet } from 'react-native';

import { Icon, type IconName } from '@/components/atoms';
import { useTheme } from '@/hooks/useTheme';

import { DiscoverStack } from './DiscoverStack';
import { JournalStack } from './JournalStack';
import { MyRecipesStack } from './MyRecipesStack';
import { ShoppingStack } from './ShoppingStack';
import type { AppTabsParamList } from './types';

const Tab = createBottomTabNavigator<AppTabsParamList>();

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
        name="DiscoverTab"
        component={DiscoverStack}
        options={{
          title: 'Découvrir',
          tabBarIcon: tabBarIcon('compass-outline', 'compass'),
        }}
      />
      <Tab.Screen
        name="MyRecipesTab"
        component={MyRecipesStack}
        options={{
          title: 'Recettes',
          tabBarIcon: tabBarIcon('restaurant-outline', 'restaurant'),
        }}
      />
      <Tab.Screen
        name="ShoppingTab"
        component={ShoppingStack}
        options={{
          title: 'Courses',
          tabBarIcon: tabBarIcon('cart-outline', 'cart'),
        }}
      />
      <Tab.Screen
        name="JournalTab"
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
