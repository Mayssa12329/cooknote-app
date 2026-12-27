/**
 * Types liés à l'authentification 100 % locale.
 * Le mot de passe n'est jamais conservé en clair : seul `passwordHash` est stocké.
 */

/** Statut commun aux actions asynchrones des stores Zustand. */
export type RequestStatus = 'idle' | 'loading' | 'success' | 'error';

export interface User {
  id: string;
  name: string;
  email: string;
  /** Hash du mot de passe (jamais le mot de passe en clair). */
  passwordHash: string;
  createdAt: string;
}

/** Session courante : référence l'utilisateur connecté. */
export interface Session {
  userId: string;
  email: string;
}

/** Données saisies dans le formulaire d'inscription. */
export interface SignUpPayload {
  name: string;
  email: string;
  password: string;
}

/** Données saisies dans le formulaire de connexion. */
export interface SignInPayload {
  email: string;
  password: string;
}
