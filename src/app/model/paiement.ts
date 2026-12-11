import { Reservation } from './reservation';

export interface Paiement {
  id?: number;
  montant: number;            // BigDecimal
  datePaiement: string;       // LocalDateTime
  modePaiement: string;       // CARTE, ESPECES, VIREMENT
  statut: string;             // PAYE, EN_ATTENTE, ECHOUE, REMBOURSE
  reservation: Reservation | null;   // OneToOne (une réservation = un seul paiement)
}
