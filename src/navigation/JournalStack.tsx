import { createNativeStackNavigator } from '@react-navigation/native-stack';
import { JournalDetailScreen } from '@/screens/journal/JournalDetailScreen';
import { JournalNewScreen } from '@/screens/journal/JournalNewScreen';
import { JournalScreen } from '@/screens/journal/JournalScreen';
import { profileHeaderOptions } from './ProfileButton';
import type { JournalStackParamList } from './types';

const Stack = createNativeStackNavigator<JournalStackParamList>();

export function JournalStack() {
  return (
    <Stack.Navigator>
      <Stack.Screen
        name="JournalList"
        component={JournalScreen}
        options={{ title: 'Carnet', ...profileHeaderOptions }}
      />
      <Stack.Screen
        name="JournalNew"
        component={JournalNewScreen}
        options={{ title: 'Nouvelle entrée' }}
      />
      <Stack.Screen
        name="JournalDetail"
        component={JournalDetailScreen}
        options={{ title: 'Entrée' }}
      />
    </Stack.Navigator>
  );
}
