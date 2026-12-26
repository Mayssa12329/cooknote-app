import { Button } from 'react-native';
import { PlaceholderScreen } from '@/components/molecules/PlaceholderScreen';
import type { AuthScreenProps } from '@/navigation/types';

export function RegisterScreen({ navigation }: AuthScreenProps<'Register'>) {
  return (
    <PlaceholderScreen title="Inscription">
      <Button
        title="Retour à la connexion"
        onPress={() => navigation.goBack()}
      />
    </PlaceholderScreen>
  );
}
