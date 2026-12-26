/**
 * Barre d'onglets principale (application connectée).
 *
 * ⚠️ Coquille provisoire : les cinq onglets n'affichent qu'un texte d'attente.
 * Le contenu réel (Découvrir, Mes recettes, Courses, Carnet, Profil) sera
 * complété dans les semaines suivantes. Rôle de ce fichier : rendre les écrans
 * d'authentification atteignables dès la semaine 1.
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
const ProfileScreen = () => (
  <Placeholder title="Profil" hint="Thème, statistiques et déconnexion." />
);

export function MainTabs() {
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
      <Tab.Screen
        name="Profile"
        component={ProfileScreen}
        options={{ title: 'Profil' }}
      />
    </Tab.Navigator>
  );
}
