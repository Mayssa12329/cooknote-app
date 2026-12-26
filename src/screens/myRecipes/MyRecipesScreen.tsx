import { Button } from 'react-native';
import { PlaceholderScreen } from '@/components/molecules/PlaceholderScreen';
import type { MyRecipesScreenProps } from '@/navigation/types';

export function MyRecipesScreen({
  navigation,
}: MyRecipesScreenProps<'MyRecipesList'>) {
  return (
    <PlaceholderScreen title="Mes recettes">
      <Button
        title="Nouvelle recette"
        onPress={() => navigation.navigate('RecipeForm')}
      />
      <Button
        title="Voir la recette r-001"
        onPress={() =>
          navigation.navigate('RecipeDetail', { recipeId: 'r-001' })
        }
      />
    </PlaceholderScreen>
  );
}
