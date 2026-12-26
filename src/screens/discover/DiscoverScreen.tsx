import { useCallback, useState } from 'react';
import { Button, View } from 'react-native';
import { RatingStars } from '@/components/molecules/RatingStars';
import { SearchBar } from '@/components/molecules/SearchBar';
import { Header } from '@/components/organisms/Header';
import { RecipeList } from '@/components/organisms/RecipeList';
import type { DiscoverScreenProps } from '@/navigation/types';
import type { Recipe } from '@/types/recipe';

// PROVISOIRE : exemples pour tester les composants. Le vrai catalogue viendra du store (F3).
const DEMO_RECIPES: Recipe[] = [
  {
    id: 'r-001',
    title: 'Pâtes au thon',
    category: 'plat',
    difficulty: 'facile',
    durationMin: 20,
    servings: 2,
    image: '',
    ingredients: [{ name: 'Pâtes', quantity: 200, unit: 'g' }],
    steps: ['Cuire les pâtes.'],
  },
  {
    id: 'r-009',
    title: 'Mousse au chocolat',
    category: 'dessert',
    difficulty: 'moyen',
    durationMin: 20,
    servings: 4,
    image: '',
    ingredients: [{ name: 'Chocolat', quantity: 200, unit: 'g' }],
    steps: ['Faire fondre le chocolat.'],
  },
];

export function DiscoverScreen({
  navigation,
}: DiscoverScreenProps<'Discover'>) {
  const [search, setSearch] = useState('');
  const [rating, setRating] = useState(3);

  const openRecipe = useCallback(
    (recipeId: string) => navigation.navigate('RecipeDetail', { recipeId }),
    [navigation],
  );

  const recipes = DEMO_RECIPES.filter(recipe =>
    recipe.title.toLowerCase().includes(search.trim().toLowerCase()),
  );

  return (
    <RecipeList
      recipes={recipes}
      onPressRecipe={openRecipe}
      header={
        <View>
          <Header title="Recettes" subtitle="Aperçu des composants" />
          <SearchBar value={search} onChangeText={setSearch} />
          <RatingStars rating={rating} onChange={setRating} />
          <Button
            title="Catégorie Plats"
            onPress={() =>
              navigation.navigate('Category', { category: 'plat' })
            }
          />
        </View>
      }
    />
  );
}
