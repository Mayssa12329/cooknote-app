/**
 * Recalcule la quantité d'un ingrédient selon le nombre de personnes choisi.
 * Arrondit proprement à 2 décimales maximum.
 */
export function scaleQuantity(
  quantity: number,
  baseServings: number,
  targetServings: number,
): number {
  if (
    !Number.isFinite(quantity) ||
    !Number.isFinite(baseServings) ||
    !Number.isFinite(targetServings) ||
    baseServings <= 0 ||
    targetServings <= 0
  ) {
    return quantity;
  }
  const scaled = (quantity * targetServings) / baseServings;
  return Math.round(scaled * 100) / 100;
}

/** Formate une quantité recalculée pour l'affichage (sans zéros inutiles). */
export function formatScaledQuantity(
  quantity: number,
  baseServings: number,
  targetServings: number,
): string {
  const value = scaleQuantity(quantity, baseServings, targetServings);
  return Number.isInteger(value) ? String(value) : String(value);
}
