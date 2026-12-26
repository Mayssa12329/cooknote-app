/**
 * Hachage et vérification des mots de passe (100 % local).
 *
 * On n'enregistre JAMAIS le mot de passe en clair : on stocke une empreinte
 * PBKDF2 (SHA-256) avec un sel aléatoire unique par utilisateur.
 *
 * Le format stocké est le suivant : `pbkdf2$<itérations>$<sel>$<empreinte>`.
 */

/* eslint-disable no-bitwise -- la comparaison en temps constant repose sur des opérations binaires. */
import { pbkdf2Sync, randomBytes } from 'react-native-quick-crypto';

const ALGORITHM = 'sha256';
const ITERATIONS = 100_000;
const KEY_LENGTH = 32;
const SALT_LENGTH = 16;

/** Compare deux chaînes en temps constant (évite les attaques temporelles). */
function safeEqual(a: string, b: string): boolean {
  if (a.length !== b.length) {
    return false;
  }
  let diff = 0;
  for (let i = 0; i < a.length; i += 1) {
    diff |= a.charCodeAt(i) ^ b.charCodeAt(i);
  }
  return diff === 0;
}

/** Calcule l'empreinte d'un mot de passe et renvoie la chaîne à stocker. */
export function hashPassword(password: string): string {
  const salt = randomBytes(SALT_LENGTH).toString('hex');
  const derived = pbkdf2Sync(
    password,
    salt,
    ITERATIONS,
    KEY_LENGTH,
    ALGORITHM,
  ).toString('hex');
  return `pbkdf2$${ITERATIONS}$${salt}$${derived}`;
}

/** Vérifie un mot de passe saisi contre l'empreinte stockée. */
export function verifyPassword(password: string, stored: string): boolean {
  const parts = stored.split('$');
  const scheme = parts[0];
  const iterationsRaw = parts[1];
  const salt = parts[2];
  const expected = parts[3];

  if (
    scheme !== 'pbkdf2' ||
    iterationsRaw === undefined ||
    salt === undefined ||
    expected === undefined
  ) {
    return false;
  }

  const iterations = Number(iterationsRaw);
  if (!Number.isInteger(iterations) || iterations <= 0) {
    return false;
  }

  const derived = pbkdf2Sync(
    password,
    salt,
    iterations,
    KEY_LENGTH,
    ALGORITHM,
  ).toString('hex');

  return safeEqual(derived, expected);
}
