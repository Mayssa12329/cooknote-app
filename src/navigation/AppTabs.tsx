/**
 * Barre d'onglets de la partie privée (application connectée).
 *
 * Conformément à l'énoncé (partie 4.2 « Partie privée — 4 onglets »), la partie
 * privée compte quatre onglets : Découvrir, Mes recettes, Courses et Carnet.
 * Le Profil n'est PAS un onglet : il est accessible depuis le header.
 *
 * ⚠️ Coquille provisoire : chaque onglet n'affiche qu'un texte d'attente. Les
 * Stacks imbriqués (Découvrir → Catégorie → Détail, etc.) et le contenu réel
 * seront complétés dans les semaines suivantes. Rôle de ce fichier à ce stade :
 * rendre la partie privée atteignable dès la semaine 1.
 */
import { createBottomTabNavigator } from '@react-navigation/bottom-tabs';
import React from 'react';

import { Text } from '@/components/atoms';
import { AppLayout } from '@/components/templates';
import { useTheme } from '@/hooks/useTheme';

import type { MainTabParamList } from './types';

const Tab = createBottomTabNavigator<MainTabParamList>();

function Placeholder({ title, hint }: { title: string; hint: string }) {
  return (
    <AppLayout title={title}>
      <Text variant="body" muted center>
        {hint}
      </Text>
    </AppLayout>
  );
}

const DiscoverScreen = () => (
  <Placeholder title="Découvrir" hint="Le catalogue de recettes arrivera ici." />
);
const MyRecipesScreen = () => (
  <Placeholder title="Mes recettes" hint="Favoris et recettes créées." />
);
const ShoppingScreen = () => (
  <Placeholder title="Courses" hint="Votre liste de courses." />
);
const JournalScreen = () => (
  <Placeholder title="Carnet" hint="Les plats que vous avez réalisés." />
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
        },
      }}
    >
      <Tab.Screen
        name="Discover"
        component={DiscoverScreen}
        options={{ title: 'Découvrir' }}
      />
      <Tab.Screen
        name="MyRecipes"
        component={MyRecipesScreen}
        options={{ title: 'Recettes' }}
      />
      <Tab.Screen
        name="Shopping"
        component={ShoppingScreen}
        options={{ title: 'Courses' }}
      />
      <Tab.Screen
        name="Journal"
        component={JournalScreen}
        options={{ title: 'Carnet' }}
      />
    </Tab.Navigator>
  );
}
