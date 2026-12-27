import React from 'react';
import { Switch } from 'react-native';
import ReactTestRenderer, { act } from 'react-test-renderer';
import { SafeAreaProvider } from 'react-native-safe-area-context';
import { ProfileScreen } from '@/screens/profile/ProfileScreen';
import { useRecipesStore } from '@/store/useRecipesStore';
import { useThemeStore } from '@/store/useThemeStore';
import { ThemeProvider } from '@/theme/ThemeContext';

test('change le thème et active les erreurs simulées', async () => {
  let tree!: ReactTestRenderer.ReactTestRenderer;
  await act(async () => {
    tree = ReactTestRenderer.create(
      <SafeAreaProvider>
        <ThemeProvider>
          <ProfileScreen />
        </ThemeProvider>
      </SafeAreaProvider>,
    );
  });
  const [themeSwitch, errorSwitch] = tree.root.findAllByType(Switch);
  await act(async () => themeSwitch?.props.onValueChange(true));
  await act(async () => errorSwitch?.props.onValueChange(true));
  expect(useThemeStore.getState().mode).toBe('dark');
  expect(useRecipesStore.getState().simulateErrors).toBe(true);
});
