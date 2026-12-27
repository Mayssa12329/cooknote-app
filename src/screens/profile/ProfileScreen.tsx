import { Button } from 'react-native';
import { PlaceholderScreen } from '@/components/molecules/PlaceholderScreen';
import { useAuthStore } from '@/store/useAuthStore';

export function ProfileScreen() {
  const signOut = useAuthStore(state => state.signOut);
  return (
    <PlaceholderScreen title="Profil">
      <Button title="Déconnexion" onPress={signOut} />
    </PlaceholderScreen>
  );
}
