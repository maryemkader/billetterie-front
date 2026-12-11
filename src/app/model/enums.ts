// Le backend stocke modePaiement et statut (Paiement) sous forme de texte libre (String).
// Le frontend propose ces valeurs pour garder des données homogènes.
export const MODES_PAIEMENT: string[] = ['CARTE', 'ESPECES', 'VIREMENT'];
export const STATUTS_PAIEMENT: string[] = ['PAYE', 'EN_ATTENTE', 'ECHOUE', 'REMBOURSE'];

/** Statut d'un événement calculé à partir de ses dates (le backend n'a pas de champ statut). */
export type StatutTemporel = 'A_VENIR' | 'EN_COURS' | 'TERMINE';
