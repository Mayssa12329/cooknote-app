import { Button } from 'react-native';
import { PlaceholderScreen } from '@/components/molecules/PlaceholderScreen';
import type { JournalScreenProps } from '@/navigation/types';

export function JournalScreen({
  navigation,
}: JournalScreenProps<'JournalList'>) {
  return (
    <PlaceholderScreen title="Carnet">
      <Button
        title="Nouvelle entrée"
        onPress={() => navigation.navigate('JournalNew')}
      />
      <Button
        title="Voir une entrée"
        onPress={() =>
          navigation.navigate('JournalDetail', { entryId: 'demo' })
        }
      />
    </PlaceholderScreen>
  );
}
