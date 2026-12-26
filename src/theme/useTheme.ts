import { theme } from './theme';
import type { Theme } from './theme';

// Les composants passent par ce hook : seul ce fichier changera avec le ThemeContext.
export function useTheme(): Theme {
  return theme;
}
