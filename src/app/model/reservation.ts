import { Utilisateur } from './utilisateur';
import { TypeBillet } from './type-billet';

export interface Reservation {
  id?: number;
  dateReservation: string;    // LocalDateTime
  quantite: number;
  utilisateur: Utilisateur | null;
  typeBillet: TypeBillet | null;
}
