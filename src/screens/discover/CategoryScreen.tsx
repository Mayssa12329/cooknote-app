import { Button } from 'react-native';
import { PlaceholderScreen } from '@/components/molecules/PlaceholderScreen';
import { CATEGORY_LABELS } from '@/types/recipe';
import type { DiscoverScreenProps } from '@/navigation/types';

export function CategoryScreen({
  navigation,
  route,
}: DiscoverScreenProps<'Category'>) {
  return (
    <PlaceholderScreen title={CATEGORY_LABELS[route.params.category]}>
      <Button
        title="Voir la recette r-001"
        onPress={() =>
          navigation.navigate('RecipeDetail', { recipeId: 'r-001' })
        }
      />
    </PlaceholderScreen>
  );
}
