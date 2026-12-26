import { Button } from 'react-native';
import { PlaceholderScreen } from '@/components/molecules/PlaceholderScreen';
import type { RootScreenProps } from '@/navigation/types';

export function ScanScreen({ navigation }: RootScreenProps<'Scan'>) {
  return (
    <PlaceholderScreen title="Scanner un QR code">
      <Button
        title="Simuler le scan de r-001"
        onPress={() =>
          navigation.popTo('App', {
            screen: 'JournalTab',
            params: { screen: 'JournalNew', params: { recipeId: 'r-001' } },
          })
        }
      />
    </PlaceholderScreen>
  );
}
