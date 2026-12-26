/**
 * Cloisonnement des données par utilisateur (D7).
 *
 * Toutes les données personnelles (favoris, liste de courses, carnet) sont
 * stockées sous un préfixe qui contient l'identifiant de l'utilisateur. Ainsi,
 * deux comptes utilisés sur le même téléphone ne partagent jamais leurs données.
 */
import { removeKeysWithPrefix } from '@/store/storage';

/** Préfixe commun à toutes les clés personnelles d'un utilisateur. */
export function userPrefix(userId: string): string {
  return `user:${userId}:`;
}

/** Construit une clé de stockage propre à un utilisateur. */
export function userKey(userId: string, key: string): string {
  return `${userPrefix(userId)}${key}`;
}

/** Supprime toutes les données personnelles d'un utilisateur (ex. déconnexion). */
export function clearUserData(userId: string): void {
  removeKeysWithPrefix(userPrefix(userId));
}
