import { createNativeStackNavigator } from '@react-navigation/native-stack';
import { CategoryScreen } from '@/screens/discover/CategoryScreen';
import { DiscoverScreen } from '@/screens/discover/DiscoverScreen';
import { RecipeDetailScreen } from '@/screens/discover/RecipeDetailScreen';
import { CATEGORY_LABELS } from '@/types/recipe';
import { profileHeaderOptions } from './ProfileButton';
import type { DiscoverStackParamList } from './types';

const Stack = createNativeStackNavigator<DiscoverStackParamList>();

export function DiscoverStack() {
  return (
    <Stack.Navigator>
      <Stack.Screen
        name="Discover"
        component={DiscoverScreen}
        options={{ title: 'Découvrir', ...profileHeaderOptions }}
      />
      <Stack.Screen
        name="Category"
        component={CategoryScreen}
        options={({ route }) => ({
          title: CATEGORY_LABELS[route.params.category],
        })}
      />
      <Stack.Screen
        name="RecipeDetail"
        component={RecipeDetailScreen}
        options={{ title: 'Recette' }}
      />
    </Stack.Navigator>
  );
}
