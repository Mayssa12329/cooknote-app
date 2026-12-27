import { PlaceholderScreen } from '@/components/molecules/PlaceholderScreen';
import type { MyRecipesScreenProps } from '@/navigation/types';

export function RecipeFormScreen({
  route,
}: MyRecipesScreenProps<'RecipeForm'>) {
  return (
    <PlaceholderScreen
      title={
        route.params?.recipeId ? 'Modifier la recette' : 'Nouvelle recette'
      }
    />
  );
}
