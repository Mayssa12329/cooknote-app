import { Button } from 'react-native';
import { PlaceholderScreen } from '@/components/molecules/PlaceholderScreen';
import { Text } from 'react-native';
import type { JournalScreenProps } from '@/navigation/types';

export function JournalNewScreen({
  navigation,
  route,
}: JournalScreenProps<'JournalNew'>) {
  return (
    <PlaceholderScreen title="Nouvelle entrée">
      <Text>Recette : {route.params?.recipeId ?? 'aucune'}</Text>
      <Button
        title="Scanner un QR code"
        onPress={() => navigation.navigate('Scan')}
      />
    </PlaceholderScreen>
  );
}
