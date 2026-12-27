/** Types liés au carnet de cuisine (plats réalisés). */

export interface JournalEntry {
  id: string;
  recipeId: string;
  recipeTitle: string;
  /** URI persistée de la photo du plat (dossier documents de l'app). */
  photoUri: string;
  /** Date ISO 8601 de réalisation. */
  date: string;
  /** Note de 1 à 5. */
  rating: number;
  comment: string;
}

/** Une entrée avant attribution de son identifiant (utilisée par le formulaire). */
export type JournalEntryDraft = Omit<JournalEntry, 'id'>;
