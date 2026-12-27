/**
 * Utilitaires de dates du carnet.
 *
 * On évite volontairement `Intl` / `toLocaleDateString` : le format est produit
 * manuellement afin de rester identique sur tous les moteurs JavaScript
 * (Hermes) et de ne dépendre d'aucune donnée régionale embarquée.
 */

/** Date du jour au format `AAAA-MM-JJ`. */
export function todayISO(): string {
  return toISODate(new Date());
}

/** Convertit une date en chaîne `AAAA-MM-JJ`. */
export function toISODate(date: Date): string {
  const day = String(date.getDate()).padStart(2, '0');
  const month = String(date.getMonth() + 1).padStart(2, '0');
  return `${date.getFullYear()}-${month}-${day}`;
}

/** Vrai si la chaîne est une date valide `AAAA-MM-JJ`. */
export function isValidISODate(value: string): boolean {
  if (!/^\d{4}-\d{2}-\d{2}$/.test(value)) {
    return false;
  }
  const date = new Date(`${value}T00:00:00`);
  return !Number.isNaN(date.getTime()) && toISODate(date) === value;
}

/** Affiche une date `AAAA-MM-JJ` au format `JJ/MM/AAAA`. */
export function formatDate(iso: string): string {
  const parts = iso.split('-');
  const year = parts[0];
  const month = parts[1];
  const day = parts[2];
  if (year === undefined || month === undefined || day === undefined) {
    return iso;
  }
  return `${day}/${month}/${year}`;
}
