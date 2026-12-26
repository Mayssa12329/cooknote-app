import { Button } from 'react-native';
import { PlaceholderScreen } from '@/components/molecules/PlaceholderScreen';
import { useSession } from '@/hooks/useSession';

export function ProfileScreen() {
  const { signOut } = useSession();
  return (
    <PlaceholderScreen title="Profil">
      <Button title="Déconnexion" onPress={signOut} />
    </PlaceholderScreen>
  );
}
