import { SafeAreaProvider } from 'react-native-safe-area-context';
import { SessionProvider } from '@/hooks/useSession';
import { RootNavigator } from '@/navigation/RootNavigator';

function App() {
  return (
    <SafeAreaProvider>
      <SessionProvider>
        <RootNavigator />
      </SessionProvider>
    </SafeAreaProvider>
  );
}

export default App;
