import { createContext, useContext, useMemo, useState } from 'react';
import type { ReactNode } from 'react';

// PROVISOIRE : sera remplacé par useAuthStore (session persistée avec MMKV).
interface Session {
  isSignedIn: boolean;
  signIn: () => void;
  signOut: () => void;
}

const SessionContext = createContext<Session | null>(null);

export function SessionProvider({ children }: { children: ReactNode }) {
  const [isSignedIn, setIsSignedIn] = useState(false);
  const value = useMemo(
    () => ({
      isSignedIn,
      signIn: () => setIsSignedIn(true),
      signOut: () => setIsSignedIn(false),
    }),
    [isSignedIn],
  );
  return (
    <SessionContext.Provider value={value}>{children}</SessionContext.Provider>
  );
}

export function useSession(): Session {
  const session = useContext(SessionContext);
  if (!session) {
    throw new Error('useSession doit être utilisé dans SessionProvider');
  }
  return session;
}
