import { createNativeStackNavigator } from '@react-navigation/native-stack';
import { JournalDetailScreen } from '@/screens/journal/JournalDetailScreen';
import { JournalFormScreen } from '@/screens/journal/JournalFormScreen';
import { JournalScreen } from '@/screens/journal/JournalScreen';
import { ScanQRScreen } from '@/screens/journal/ScanQRScreen';
import type { JournalStackParamList } from './types';

const Stack = createNativeStackNavigator<JournalStackParamList>();

export function JournalStack() {
  return (
    <Stack.Navigator screenOptions={{ headerShown: false }}>
      <Stack.Screen name="Journal" component={JournalScreen} />
      <Stack.Screen name="JournalForm" component={JournalFormScreen} />
      <Stack.Screen name="JournalDetail" component={JournalDetailScreen} />
      <Stack.Screen
        name="ScanQR"
        component={ScanQRScreen}
        options={{ presentation: 'modal' }}
      />
    </Stack.Navigator>
  );
}
