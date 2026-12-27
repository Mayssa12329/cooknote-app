// Règle de trois : quantité de base × personnes voulues ÷ personnes de la recette.
export function scaleQuantity(
  quantity: number,
  baseServings: number,
  targetServings: number,
): number {
  if (baseServings <= 0) {
    return quantity;
  }
  const scaled = (quantity * targetServings) / baseServings;
  // Deux décimales au maximum (évite 0.6666666).
  return Math.round(scaled * 100) / 100;
}
