import { Button } from 'react-native';
import { PlaceholderScreen } from '@/components/molecules/PlaceholderScreen';
import type { DiscoverScreenProps } from '@/navigation/types';

export function DiscoverScreen({
  navigation,
}: DiscoverScreenProps<'Discover'>) {
  return (
    <PlaceholderScreen title="Découvrir">
      <Button
        title="Catégorie Plats"
        onPress={() => navigation.navigate('Category', { category: 'plat' })}
      />
    </PlaceholderScreen>
  );
}
