/**
 * Tests de rendu des composants de base.
 *
 * On utilise `react-test-renderer` exactement comme le fait le template de la
 * CLI React Native (`__tests__/App.test.tsx`) : aucune librairie de test
 * supplémentaire n'est nécessaire.
 */

import React from 'react';
import { TextInput } from 'react-native';
import ReactTestRenderer from 'react-test-renderer';

import { Badge } from '@/components/atoms';
import { RatingStars, RecipeCard, SearchBar } from '@/components/molecules';
import { Header, RecipeList } from '@/components/organisms';
import { ThemeProvider } from '@/theme/ThemeContext';
import type { Recipe } from '@/types/recipe';

const recipe: Recipe = {
  id: 'pates-au-thon',
  title: 'Pâtes au thon',
  category: 'plat',
  difficulty: 'facile',
  durationMin: 15,
  servings: 2,
  image: 'pates-au-thon.jpg',
  ingredients: [{ name: 'Pâtes', quantity: 200, unit: 'g' }],
  steps: ['Cuire les pâtes.'],
};

/** Rend un composant sous `<ThemeProvider>` (requis par `useTheme`). */
async function renderWithTheme(ui: React.ReactElement) {
  let renderer: ReactTestRenderer.ReactTestRenderer | undefined;
  await ReactTestRenderer.act(() => {
    renderer = ReactTestRenderer.create(<ThemeProvider>{ui}</ThemeProvider>);
  });
  if (renderer === undefined) {
    throw new Error('Le rendu du composant a échoué.');
  }
  return renderer;
}

/**
 * Récupère tout le texte rendu, dans l'ordre de l'arbre.
 * On parcourt les instances plutôt que `toJSON()` : le `FlatList` contient des
 * références circulaires (Providers de contexte) qui rendent la sérialisation
 * JSON impossible.
 */
function textOf(renderer: ReactTestRenderer.ReactTestRenderer): string {
  const parts: string[] = [];
  const walk = (node: ReactTestRenderer.ReactTestInstance) => {
    for (const child of node.children) {
      if (typeof child === 'string') {
        parts.push(child);
      } else {
        walk(child);
      }
    }
  };
  walk(renderer.root);
  return parts.join('');
}

/** Premier nœud portant le libellé d'accessibilité donné et un `onPress`. */
function pressable(
  renderer: ReactTestRenderer.ReactTestRenderer,
  accessibilityLabel: string,
) {
  const node = renderer.root
    .findAllByProps({ accessibilityLabel })
    .find(candidate => typeof candidate.props.onPress === 'function');
  if (node === undefined) {
    throw new Error(`Aucun bouton « ${accessibilityLabel} » trouvé.`);
  }
  return node;
}

describe('Badge', () => {
  it('affiche son libellé', async () => {
    const renderer = await renderWithTheme(<Badge label="Facile" />);

    expect(textOf(renderer)).toContain('Facile');
  });
});

describe('SearchBar', () => {
  it('affiche la valeur courante et propage la saisie', async () => {
    const onChangeText = jest.fn();
    const renderer = await renderWithTheme(
      <SearchBar value="poulet" onChangeText={onChangeText} />,
    );

    const input = renderer.root.findByType(TextInput);
    expect(input.props.value).toBe('poulet');

    await ReactTestRenderer.act(() => {
      input.props.onChangeText('poulet rôti');
    });
    expect(onChangeText).toHaveBeenCalledWith('poulet rôti');
  });

  it('vide le champ via le bouton effacer', async () => {
    const onChangeText = jest.fn();
    const renderer = await renderWithTheme(
      <SearchBar value="poulet" onChangeText={onChangeText} />,
    );

    const clear = pressable(renderer, 'Effacer');
    await ReactTestRenderer.act(() => {
      clear.props.onPress();
    });
    expect(onChangeText).toHaveBeenCalledWith('');
  });
});

describe('RatingStars', () => {
  it('affiche le nombre d’étoiles pleines correspondant à la note', async () => {
    const renderer = await renderWithTheme(<RatingStars rating={3} />);
    const tree = textOf(renderer);

    expect(tree.match(/★/g)).toHaveLength(3);
    expect(tree.match(/☆/g)).toHaveLength(2);
  });

  it('remonte la note choisie quand elle est modifiable', async () => {
    const onChange = jest.fn();
    const renderer = await renderWithTheme(
      <RatingStars rating={2} onChange={onChange} />,
    );

    const fifthStar = pressable(renderer, '5 sur 5');
    await ReactTestRenderer.act(() => {
      fifthStar.props.onPress();
    });
    expect(onChange).toHaveBeenCalledWith(5);
  });
});

describe('Header', () => {
  it('affiche le titre et le sous-titre', async () => {
    const renderer = await renderWithTheme(
      <Header title="Découvrir" subtitle="Toutes les recettes" />,
    );
    const tree = textOf(renderer);

    expect(tree).toContain('Découvrir');
    expect(tree).toContain('Toutes les recettes');
  });
});

describe('RecipeList', () => {
  it('affiche les recettes fournies', async () => {
    const renderer = await renderWithTheme(
      <RecipeList recipes={[recipe]} onPressRecipe={jest.fn()} />,
    );

    expect(textOf(renderer)).toContain('Pâtes au thon');
  });

  it('affiche le message vide quand il n’y a aucune recette', async () => {
    const renderer = await renderWithTheme(
      <RecipeList
        recipes={[]}
        onPressRecipe={jest.fn()}
        emptyMessage="Aucune recette pour le moment."
      />,
    );

    expect(textOf(renderer)).toContain('Aucune recette pour le moment.');
  });

  it('remonte l’identifiant de la recette pressée', async () => {
    const onPressRecipe = jest.fn();
    const renderer = await renderWithTheme(
      <RecipeList recipes={[recipe]} onPressRecipe={onPressRecipe} />,
    );

    const card = renderer.root.findByType(RecipeCard);
    await ReactTestRenderer.act(() => {
      card.props.onPress(recipe.id);
    });
    expect(onPressRecipe).toHaveBeenCalledWith('pates-au-thon');
  });
});
