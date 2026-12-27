import React from 'react';
import { Alert, Text } from 'react-native';
import ReactTestRenderer, { act } from 'react-test-renderer';
import { SafeAreaProvider } from 'react-native-safe-area-context';
import { Button, Chip, Input } from '@/components/atoms';
import { MyRecipesScreen } from '@/screens/myRecipes/MyRecipesScreen';
import { RecipeFormScreen } from '@/screens/myRecipes/RecipeFormScreen';
import { useRecipesStore } from '@/store/useRecipesStore';
import { ThemeProvider } from '@/theme/ThemeContext';

const navigation = { navigate: jest.fn(), replace: jest.fn(), setOptions: jest.fn() };
const mine = () => Object.values(useRecipesStore.getState().userRecipesByUser).flat();

async function render(element: React.ReactElement) {
  let tree!: ReactTestRenderer.ReactTestRenderer;
  await act(async () => {
    tree = ReactTestRenderer.create(
      <SafeAreaProvider>
        <ThemeProvider>{element}</ThemeProvider>
      </SafeAreaProvider>,
    );
  });
  return tree;
}

const press = (tree: ReactTestRenderer.ReactTestRenderer, label: string) =>
  act(async () => {
    [...tree.root.findAllByType(Button), ...tree.root.findAllByType(Chip)]
      .find(node => node.props.label === label)
      ?.props.onPress();
  });

const type = (tree: ReactTestRenderer.ReactTestRenderer, label: string, value: string) =>
  act(async () => {
    tree.root
      .findAllByType(Input)
      .find(node => node.props.label === label)
      ?.props.onChangeText(value);
  });

const form = () => (
  <RecipeFormScreen navigation={navigation as never} route={{ params: undefined } as never} />
);

test('refuse un formulaire incomplet', async () => {
  const tree = await render(form());
  await press(tree, 'Enregistrer');
  expect(mine()).toHaveLength(0);
  const texts = tree.root.findAllByType(Text).map(node => node.props.children);
  expect(texts).toContain('Corrigez les erreurs signalées.');
});

test('crée puis supprime une recette après confirmation', async () => {
  const tree = await render(form());
  await type(tree, 'Titre', 'Ma soupe');
  await type(tree, 'Durée (minutes)', '20');
  await type(tree, 'Ingrédient 1', 'Lentilles');
  await type(tree, 'Quantité', '1,5');
  await type(tree, 'Étape 1', 'Cuire.');
  await press(tree, 'Enregistrer');
  expect(mine()[0]?.ingredients[0]?.quantity).toBe(1.5);

  const alert = jest.spyOn(Alert, 'alert').mockImplementation(() => {});
  const list = await render(
    <MyRecipesScreen navigation={navigation as never} route={{} as never} />,
  );
  await press(list, 'Créées par moi');
  await press(list, 'Supprimer');
  expect(mine()).toHaveLength(1);
  await act(async () => alert.mock.calls[0]?.[2]?.[1]?.onPress?.());
  expect(mine()).toHaveLength(0);
  await act(async () => {
    await new Promise<void>(resolve => setTimeout(() => resolve(), 1000));
  });
});
