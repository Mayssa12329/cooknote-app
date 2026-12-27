/**
 * Adaptateur MMKV pour le middleware `persist` de Zustand.
 *
 * C'est le SEUL module autorisé à parler directement à MMKV : les stores
 * l'utilisent via `createJSONStorage`, et les écrans ne touchent jamais MMKV.
 *
 * Voir la règle d'architecture : écran ➜ store ➜ (repository | persist/MMKV).
 */
import { createMMKV } from 'react-native-mmkv';
import type { StateStorage } from 'zustand/middleware';

/** Instance MMKV unique de l'application (stockage clé/valeur rapide, local et persistant). */
export const mmkv = createMMKV({ id: 'cooknote' });

/**
 * Adaptateur exposant l'interface attendue par `createJSONStorage`.
 * On renvoie `null` (et non `undefined`) quand la clé est absente, comme l'exige Zustand.
 */
export const zustandStorage: StateStorage = {
  setItem: (name, value) => {
    mmkv.set(name, value);
  },
  getItem: (name) => mmkv.getString(name) ?? null,
  removeItem: (name) => {
    mmkv.remove(name);
  },
};

/**
 * Lit une valeur JSON typée depuis MMKV.
 * Renvoie `null` si la clé est absente ou si le contenu n'est pas du JSON valide.
 */
export function getJSON<T>(key: string): T | null {
  const raw = mmkv.getString(key);
  if (raw === undefined) {
    return null;
  }
  try {
    return JSON.parse(raw) as T;
  } catch {
    return null;
  }
}

/** Écrit une valeur quelconque au format JSON dans MMKV. */
export function setJSON(key: string, value: unknown): void {
  mmkv.set(key, JSON.stringify(value));
}

/**
 * Supprime de MMKV toutes les clés commençant par le préfixe donné.
 * Utile pour la déconnexion ou la suppression d'un compte (données par utilisateur).
 */
export function removeKeysWithPrefix(prefix: string): void {
  for (const key of mmkv.getAllKeys()) {
    if (key.startsWith(prefix)) {
      mmkv.remove(key);
    }
  }
}
