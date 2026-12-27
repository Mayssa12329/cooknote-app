import { createNativeStackNavigator } from '@react-navigation/native-stack';
import { CategoryScreen } from '@/screens/discover/CategoryScreen';
import { DiscoverScreen } from '@/screens/discover/DiscoverScreen';
import { RecipeDetailScreen } from '@/screens/discover/RecipeDetailScreen';
import type { DiscoverStackParamList } from './types';

const Stack = createNativeStackNavigator<DiscoverStackParamList>();

export function DiscoverStack() {
  return (
    <Stack.Navigator screenOptions={{ headerShown: false }}>
      <Stack.Screen name="Discover" component={DiscoverScreen} />
      <Stack.Screen name="Category" component={CategoryScreen} />
      <Stack.Screen name="RecipeDetail" component={RecipeDetailScreen} />
    </Stack.Navigator>
  );
}
