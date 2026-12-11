import { Evenement } from './evenement';

export interface TypeBillet {
  id?: number;
  nom: string;                // Standard, VIP, Étudiant...
  prix: number;               // BigDecimal
  quantiteDisponible: number;
  evenement: Evenement | null;
}
