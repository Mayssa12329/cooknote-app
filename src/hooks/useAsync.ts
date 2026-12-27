import { useCallback, useEffect, useState } from 'react';

interface AsyncState<T> {
  data: T | null;
  loading: boolean;
  error: string | null;
}

/**
 * Exécute une requête et expose chargement / erreur / réessayer.
 * `task` doit être mémorisée avec useCallback.
 */
export function useAsync<T>(task: () => Promise<T>) {
  const [state, setState] = useState<AsyncState<T>>({
    data: null,
    loading: true,
    error: null,
  });
  const [attempt, setAttempt] = useState(0);

  useEffect(() => {
    let cancelled = false; // ignore la réponse d'une requête devenue inutile
    setState(previous => ({ ...previous, loading: true, error: null }));
    task()
      .then(data => {
        if (!cancelled) {
          setState({ data, loading: false, error: null });
        }
      })
      .catch((error: unknown) => {
        if (!cancelled) {
          const message = error instanceof Error ? error.message : 'Une erreur est survenue.';
          setState({ data: null, loading: false, error: message });
        }
      });
    return () => {
      cancelled = true;
    };
  }, [task, attempt]);

  const retry = useCallback(() => setAttempt(count => count + 1), []);

  return { ...state, retry };
}
