import React from 'react';
import { Text } from 'react-native';
import ReactTestRenderer, { act } from 'react-test-renderer';
import { SafeAreaProvider } from 'react-native-safe-area-context';
import { Button } from '@/components/atoms';
import { RecipeDetailScreen } from '@/screens/discover/RecipeDetailScreen';
import { useShoppingStore } from '@/store/useShoppingStore';
import { ThemeProvider } from '@/theme/ThemeContext';

const textsOf = (tree: ReactTestRenderer.ReactTestRenderer) =>
  tree.root
    .findAllByType(Text)
    .map(node => [node.props.children].flat().join(''))
    .join(' | ');

async function render(recipeId: string) {
  let tree!: ReactTestRenderer.ReactTestRenderer;
  await act(async () => {
    tree = ReactTestRenderer.create(
      <SafeAreaProvider>
        <ThemeProvider>
          <RecipeDetailScreen route={{ params: { recipeId } }} />
        </ThemeProvider>
      </SafeAreaProvider>,
    );
  });
  await act(async () => {
    await new Promise<void>(resolve => setTimeout(() => resolve(), 1000));
  });
  return tree;
}

test('recalcule les quantités et ajoute aux courses', async () => {
  const tree = await render('r-001');
  expect(textsOf(tree)).toContain('Pâtes : 200 g');

  const plus = () =>
    tree.root.findByProps({ accessibilityLabel: 'Une personne de plus' });
  await act(async () => plus().props.onPress());
  await act(async () => plus().props.onPress());
  expect(textsOf(tree)).toContain('Pâtes : 400 g');

  const add = tree.root
    .findAllByType(Button)
    .find(button => button.props.label === 'Ajouter à ma liste de courses');
  await act(async () => add?.props.onPress());
  const items = Object.values(useShoppingStore.getState().itemsByUser).flat();
  expect(items.find(item => item.name === 'Pâtes')?.quantity).toBe(400);
});

test('affiche une erreur avec Réessayer pour un identifiant inconnu', async () => {
  const tree = await render('r-999');
  expect(textsOf(tree)).toContain('Recette introuvable');
  expect(textsOf(tree)).toContain('Réessayer');
});
