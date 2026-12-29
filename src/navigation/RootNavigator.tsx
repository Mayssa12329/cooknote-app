import { createNativeStackNavigator } from '@react-navigation/native-stack';
import { PhotoCaptureScreen } from '@/screens/journal/PhotoCaptureScreen';
import { ScanScreen } from '@/screens/journal/ScanScreen';
import { ProfileScreen } from '@/screens/profile/ProfileScreen';
import { useAuthStore } from '@/store/useAuthStore';
import { AppTabs } from './AppTabs';
import { AuthStack } from './AuthStack';
import type { RootStackParamList } from './types';

const Stack = createNativeStackNavigator<RootStackParamList>();

/** Bascule automatiquement entre le flux public (`Auth`) et le flux privé (`App` + modale `Scan`). */
export function RootNavigator() {
  const isSignedIn = useAuthStore(state => state.currentUser !== null);

  return (
    <Stack.Navigator>
      {isSignedIn ? (
        <>
          <Stack.Screen
            name="App"
            component={AppTabs}
            options={{ headerShown: false }}
          />
          <Stack.Screen
            name="Profile"
            component={ProfileScreen}
            options={{ title: 'Profil' }}
          />
          <Stack.Screen
            name="Scan"
            component={ScanScreen}
            options={{ presentation: 'modal', title: 'Scanner' }}
          />
          <Stack.Screen
            name="PhotoCapture"
            component={PhotoCaptureScreen}
            options={{ presentation: 'modal', title: 'Photo' }}
          />
        </>
      ) : (
        <Stack.Screen
          name="Auth"
          component={AuthStack}
          options={{ headerShown: false }}
        />
      )}
    </Stack.Navigator>
  );
}
