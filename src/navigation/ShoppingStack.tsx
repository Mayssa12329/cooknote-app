import { createNativeStackNavigator } from '@react-navigation/native-stack';
import { ShoppingScreen } from '@/screens/shopping/ShoppingScreen';
import { profileHeaderOptions } from './ProfileButton';
import type { ShoppingStackParamList } from './types';

const Stack = createNativeStackNavigator<ShoppingStackParamList>();

export function ShoppingStack() {
  return (
    <Stack.Navigator>
      <Stack.Screen
        name="Shopping"
        component={ShoppingScreen}
        options={{ title: 'Courses', ...profileHeaderOptions }}
      />
    </Stack.Navigator>
  );
}
