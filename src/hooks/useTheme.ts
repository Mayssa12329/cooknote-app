/** Hook d'accès au thème courant. Doit être utilisé sous `<ThemeProvider>`. */
import { useContext } from 'react';

import { ThemeContext, type ThemeContextValue } from '@/theme/ThemeContext';

export function useTheme(): ThemeContextValue {
  const context = useContext(ThemeContext);
  if (context === undefined) {
    throw new Error("useTheme doit être utilisé à l'intérieur de <ThemeProvider>.");
  }
  return context;
}
