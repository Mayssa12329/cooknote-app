/** Types liés à la liste de courses (regroupée par recette). */

export interface ShoppingItem {
  id: string;
  recipeId: string;
  recipeTitle: string;
  name: string;
  quantity: number;
  unit: string;
  checked: boolean;
}
