import React from 'react';
import ReactTestRenderer, { act } from 'react-test-renderer';
import { DiscoverScreen } from '@/screens/discover/DiscoverScreen';
import { CategoryScreen } from '@/screens/discover/CategoryScreen';
import { ThemeProvider } from '@/theme/ThemeContext';

const textsOf = (tree: ReactTestRenderer.ReactTestRenderer) =>
  tree.root
    .findAllByType(require('react-native').Text)
    .map(node => [node.props.children].flat().join(''))
    .join(' | ');

const sleep = () => act(async () => { await new Promise<void>(r => setTimeout(() => r(), 1000)); });
// Deux attentes : la fin de la frappe (debounce), puis la réponse du repository.
const wait = async () => { await sleep(); await sleep(); };

test('Découvrir affiche la recette du jour, les catégories et la recherche', async () => {
  const navigation = { navigate: jest.fn() };
  let tree!: ReactTestRenderer.ReactTestRenderer;
  await act(async () => {
    tree = ReactTestRenderer.create(
      <ThemeProvider><DiscoverScreen navigation={navigation as never} route={{} as never} /></ThemeProvider>,
    );
  });
  await wait();
  const out = () => textsOf(tree);
  expect(out()).toContain('Une autre recette');
  expect(out()).toContain('Desserts');
  const input = tree.root.findByType(require('react-native').TextInput);
  await act(async () => { input.props.onChangeText('tahin'); });
  await wait();
  expect(out()).toContain('Houmous');
  await act(async () => { input.props.onChangeText('zzzz'); });
  await wait();
  expect(out()).toContain('Aucune recette');
  await act(async () => { tree.unmount(); });
}, 15000);

test('Catégorie affiche ses recettes', async () => {
  let tree!: ReactTestRenderer.ReactTestRenderer;
  await act(async () => {
    tree = ReactTestRenderer.create(
      <ThemeProvider><CategoryScreen navigation={{ navigate: jest.fn() } as never} route={{ params: { category: 'dessert' } } as never} /></ThemeProvider>,
    );
  });
  await wait();
  expect(textsOf(tree)).toContain('Mousse au chocolat');
  await act(async () => { tree.unmount(); });
}, 15000);
