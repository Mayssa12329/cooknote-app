import { createBottomTabNavigator } from '@react-navigation/bottom-tabs';
import { Text } from 'react-native';
import { DiscoverStack } from './DiscoverStack';
import { JournalStack } from './JournalStack';
import { MyRecipesStack } from './MyRecipesStack';
import { ShoppingStack } from './ShoppingStack';
import type { AppTabsParamList } from './types';

const Tab = createBottomTabNavigator<AppTabsParamList>();

const icon = (emoji: string) => () => <Text>{emoji}</Text>;

export function AppTabs() {
  return (
    <Tab.Navigator screenOptions={{ headerShown: false }}>
      <Tab.Screen
        name="DiscoverTab"
        component={DiscoverStack}
        options={{ title: 'Découvrir', tabBarIcon: icon('🔍') }}
      />
      <Tab.Screen
        name="MyRecipesTab"
        component={MyRecipesStack}
        options={{ title: 'Mes recettes', tabBarIcon: icon('🍲') }}
      />
      <Tab.Screen
        name="ShoppingTab"
        component={ShoppingStack}
        options={{ title: 'Courses', tabBarIcon: icon('🛒') }}
      />
      <Tab.Screen
        name="JournalTab"
        component={JournalStack}
        options={{ title: 'Carnet', tabBarIcon: icon('📔') }}
      />
    </Tab.Navigator>
  );
}
