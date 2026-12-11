import { Component, OnInit } from '@angular/core';
import { CurrencyPipe, DatePipe } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { ActivatedRoute, RouterLink } from '@angular/router';
import { forkJoin } from 'rxjs';
import { UtilisateurService } from '../../service/utilisateur.service';
import { ReservationService } from '../../service/reservation.service';
import { PaiementService } from '../../service/paiement.service';
import { Utilisateur } from '../../model/utilisateur';
import { Reservation } from '../../model/reservation';
import { estIntrouvable, messageErreur } from '../../service/http-error';
import { AlertMessageComponent } from '../alert-message/alert-message.component';
import { StatutBadgeComponent } from '../statut-badge/statut-badge.component';

/** Détails d'un utilisateur + ses réservations (filtrées côté frontend). */
@Component({
  selector: 'app-utilisateur-detail',
  standalone: true,
  imports: [CurrencyPipe, DatePipe, FormsModule, RouterLink, AlertMessageComponent, StatutBadgeComponent],
  templateUrl: './utilisateur-detail.component.html'
})
export class UtilisateurDetailComponent implements OnInit {
  utilisateur: Utilisateur | null = null;
  reservations: Reservation[] = [];
  reservationsPayees = new Set<number>();
  filtre: '' | 'PAYEE' | 'NON_PAYEE' = '';
  chargement = true;
  introuvable = false;
  erreur = '';

  constructor(
    private route: ActivatedRoute,
    private utilisateurService: UtilisateurService,
    private reservationService: ReservationService,
    private paiementService: PaiementService
  ) {}

  ngOnInit(): void {
    const id = Number(this.route.snapshot.paramMap.get('id'));
    this.utilisateurService.getById(id).subscribe({
      next: (u) => {
        this.chargement = false;
        if (!u) {
          this.introuvable = true;   // réponse vide = id inexistant
          return;
        }
        this.utilisateur = u;
        this.chargerReservations(id);
      },
      error: (err) => {
        this.chargement = false;
        this.introuvable = estIntrouvable(err);
        if (!this.introuvable) this.erreur = messageErreur(err, 'Le chargement');
      }
    });
  }

  private chargerReservations(id: number): void {
    forkJoin({
      reservations: this.reservationService.getAll(),
      paiements: this.paiementService.getAll()
    }).subscribe({
      next: ({ reservations, paiements }) => {
        this.reservations = reservations.filter((r) => r.utilisateur?.id === id);
        this.reservationsPayees = new Set(
          paiements.filter((p) => p.statut === 'PAYE' && p.reservation?.id).map((p) => p.reservation!.id!)
        );
      },
      error: (err) => (this.erreur = messageErreur(err, 'Le chargement des réservations'))
    });
  }

  statutPaiement(r: Reservation): 'PAYEE' | 'NON_PAYEE' {
    return this.reservationsPayees.has(r.id!) ? 'PAYEE' : 'NON_PAYEE';
  }

  montant(r: Reservation): number {
    return Number(r.typeBillet?.prix ?? 0) * (r.quantite ?? 0);
  }

  get reservationsFiltrees(): Reservation[] {
    return this.filtre ? this.reservations.filter((r) => this.statutPaiement(r) === this.filtre) : this.reservations;
  }

  get totalPaye(): number {
    return this.reservations.filter((r) => this.statutPaiement(r) === 'PAYEE').reduce((s, r) => s + this.montant(r), 0);
  }
}
