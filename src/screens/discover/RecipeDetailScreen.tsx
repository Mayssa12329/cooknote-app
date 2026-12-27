import { PlaceholderScreen } from '@/components/molecules/PlaceholderScreen';

// Utilisé par la stack Découvrir et la stack Mes recettes.
interface Props {
  route: { params: { recipeId: string } };
}

export function RecipeDetailScreen({ route }: Props) {
  return <PlaceholderScreen title={`Recette ${route.params.recipeId}`} />;
}
