import { Component, OnInit } from '@angular/core';
import { CurrencyPipe, DatePipe } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { RouterLink } from '@angular/router';
import { forkJoin } from 'rxjs';
import { ReservationService } from '../../service/reservation.service';
import { PaiementService } from '../../service/paiement.service';
import { Reservation } from '../../model/reservation';
import { Paiement } from '../../model/paiement';
import { messageErreur } from '../../service/http-error';
import { AlertMessageComponent } from '../alert-message/alert-message.component';
import { StatutBadgeComponent } from '../statut-badge/statut-badge.component';

@Component({
  selector: 'app-reservation-list',
  standalone: true,
  imports: [CurrencyPipe, DatePipe, FormsModule, RouterLink, AlertMessageComponent, StatutBadgeComponent],
  templateUrl: './reservation-list.component.html'
})
export class ReservationListComponent implements OnInit {
  reservations: Reservation[] = [];
  /** Paiement associé à chaque réservation (relation OneToOne) */
  paiementParReservation = new Map<number, Paiement>();
  filtre: '' | 'PAYEE' | 'NON_PAYEE' = '';
  chargement = true;
  enCoursId: number | null = null;
  erreur = '';
  succes = '';

  constructor(private reservationService: ReservationService, private paiementService: PaiementService) {}

  ngOnInit(): void {
    this.charger();
  }

  charger(): void {
    this.chargement = true;
    forkJoin({
      reservations: this.reservationService.getAll(),
      paiements: this.paiementService.getAll()
    }).subscribe({
      next: ({ reservations, paiements }) => {
        this.reservations = reservations.sort((a, b) => (b.id ?? 0) - (a.id ?? 0));
        this.paiementParReservation = new Map(
          paiements.filter((p) => p.reservation?.id).map((p) => [p.reservation!.id!, p] as [number, Paiement])
        );
        this.chargement = false;
      },
      error: (err) => {
        this.erreur = messageErreur(err, 'Le chargement des réservations');
        this.chargement = false;
      }
    });
  }

  estPayee(r: Reservation): boolean {
    return this.paiementParReservation.has(r.id!);
  }

  statutPaiement(r: Reservation): 'PAYEE' | 'NON_PAYEE' {
    return this.estPayee(r) ? 'PAYEE' : 'NON_PAYEE';
  }

  /** Montant = prix du billet x quantité (le backend ne stocke pas de montant sur la réservation). */
  montant(r: Reservation): number {
    return Number(r.typeBillet?.prix ?? 0) * (r.quantite ?? 0);
  }

  get reservationsFiltrees(): Reservation[] {
    return this.filtre ? this.reservations.filter((r) => this.statutPaiement(r) === this.filtre) : this.reservations;
  }

  supprimer(reservation: Reservation): void {
    // Une réservation payée est référencée par un paiement : la base refuserait la suppression
    if (this.estPayee(reservation)) {
      this.erreur = `La réservation n°${reservation.id} a un paiement : supprimez d'abord le paiement.`;
      return;
    }
    if (!confirm(`Supprimer la réservation n°${reservation.id} ?`)) {
      return;
    }
    this.enCoursId = reservation.id!;
    this.reservationService.delete(reservation.id!).subscribe({
      next: () => {
        this.reservations = this.reservations.filter((r) => r.id !== reservation.id);
        this.succes = `Réservation n°${reservation.id} supprimée.`;
        this.enCoursId = null;
      },
      error: (err) => {
        this.erreur = messageErreur(err, 'La suppression');
        this.enCoursId = null;
        this.charger();   // on resynchronise la liste avec le serveur
      }
    });
  }
}
