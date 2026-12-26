import { Button } from 'react-native';
import { PlaceholderScreen } from '@/components/molecules/PlaceholderScreen';
import { useSession } from '@/hooks/useSession';
import type { AuthScreenProps } from '@/navigation/types';

export function LoginScreen({ navigation }: AuthScreenProps<'Login'>) {
  const { signIn } = useSession();
  return (
    <PlaceholderScreen title="Connexion">
      <Button title="Se connecter (test)" onPress={signIn} />
      <Button
        title="Créer un compte"
        onPress={() => navigation.navigate('Register')}
      />
    </PlaceholderScreen>
  );
}
