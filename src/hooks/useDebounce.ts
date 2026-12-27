import { useEffect, useState } from 'react';

/** Renvoie la valeur seulement quand elle n'a plus changé pendant `delayMs`. */
export function useDebounce<T>(value: T, delayMs: number): T {
  const [debounced, setDebounced] = useState(value);

  useEffect(() => {
    const timer = setTimeout(() => setDebounced(value), delayMs);
    // Nettoyage : une nouvelle frappe annule le minuteur précédent.
    return () => clearTimeout(timer);
  }, [value, delayMs]);

  return debounced;
}
