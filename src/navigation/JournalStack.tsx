import { createNativeStackNavigator } from '@react-navigation/native-stack';
import { JournalDetailScreen } from '@/screens/journal/JournalDetailScreen';
import { JournalNewScreen } from '@/screens/journal/JournalNewScreen';
import { JournalScreen } from '@/screens/journal/JournalScreen';
import type { JournalStackParamList } from './types';

const Stack = createNativeStackNavigator<JournalStackParamList>();

export function JournalStack() {
  return (
    <Stack.Navigator screenOptions={{ headerShown: false }}>
      <Stack.Screen name="JournalList" component={JournalScreen} />
      <Stack.Screen name="JournalNew" component={JournalNewScreen} />
      <Stack.Screen name="JournalDetail" component={JournalDetailScreen} />
    </Stack.Navigator>
  );
}
