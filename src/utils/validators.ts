/**
 * Validateurs partagés pour l'authentification (F1, F2) et les formulaires (F7).
 */
const EMAIL_PATTERN = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

export const MIN_PASSWORD_LENGTH = 8;

export function validateName(name: string): string | null {
  return name.trim().length < 2
    ? 'Le nom doit contenir au moins 2 caractères.'
    : null;
}

export function validateEmail(email: string): string | null {
  return EMAIL_PATTERN.test(email.trim())
    ? null
    : 'Veuillez saisir une adresse e-mail valide.';
}

export function validatePassword(password: string): string | null {
  return password.length < MIN_PASSWORD_LENGTH
    ? `Le mot de passe doit contenir au moins ${MIN_PASSWORD_LENGTH} caractères.`
    : null;
}

export function validatePasswordConfirmation(
  password: string,
  confirmation: string,
): string | null {
  if (confirmation.length === 0) {
    return 'Veuillez confirmer le mot de passe.';
  }
  return password !== confirmation
    ? 'Les mots de passe ne correspondent pas.'
    : null;
}
