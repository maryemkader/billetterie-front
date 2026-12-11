import { Component, OnInit } from '@angular/core';
import { CurrencyPipe, DatePipe, UpperCasePipe } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { RouterLink } from '@angular/router';
import { Observable, forkJoin, of } from 'rxjs';
import { catchError } from 'rxjs/operators';
import { EvenementService } from '../../service/evenement.service';
import { ReservationService } from '../../service/reservation.service';
import { PaiementService } from '../../service/paiement.service';
import { Evenement } from '../../model/evenement';
import { Reservation } from '../../model/reservation';
import { Paiement } from '../../model/paiement';
import { messageErreur } from '../../service/http-error';
import { AlertMessageComponent } from '../alert-message/alert-message.component';

interface LigneStat {
  evenementId: number;
  titre: string;
  valeur: number;
}

/** Tableau de bord : événements à venir (GET /a-venir), recherche par titre (GET /rechercher), statistiques. */
@Component({
  selector: 'app-accueil',
  standalone: true,
  imports: [FormsModule, RouterLink, CurrencyPipe, DatePipe, UpperCasePipe, AlertMessageComponent],
  templateUrl: './accueil.component.html'
})
export class AccueilComponent implements OnInit {
  prochains: Evenement[] = [];
  top: LigneStat[] = [];
  chiffres: LigneStat[] = [];
  chargement = true;
  erreur = '';

  titre = '';                         // two-way binding [(ngModel)]
  resultats: Evenement[] | null = null;
  rechercheEnCours = false;

  constructor(
    private evenementService: EvenementService,
    private reservationService: ReservationService,
    private paiementService: PaiementService
  ) {}

  ngOnInit(): void {
    forkJoin({
      aVenir: this.sansErreur(this.evenementService.getAVenir(), 'des événements à venir'),
      reservations: this.sansErreur(this.reservationService.getAll(), 'des réservations'),
      paiements: this.sansErreur(this.paiementService.getAll(), 'des paiements')
    }).subscribe(({ aVenir, reservations, paiements }) => {
      this.prochains = [...aVenir].sort((a, b) => a.dateDebut.localeCompare(b.dateDebut)).slice(0, 5);
      this.top = this.calculerTop(reservations);
      this.chiffres = this.calculerChiffres(paiements);
      this.chargement = false;
    });
  }

  /** Une requête en échec renvoie une liste vide : les autres blocs restent affichés. */
  private sansErreur<T>(requete: Observable<T[]>, quoi: string): Observable<T[]> {
    return requete.pipe(
      catchError((err) => {
        this.erreur = messageErreur(err, `Le chargement ${quoi}`);
        return of([] as T[]);
      })
    );
  }

  /** Top 5 des événements par nombre de billets réservés. */
  private calculerTop(reservations: Reservation[]): LigneStat[] {
    const parEvenement = new Map<number, LigneStat>();
    for (const r of reservations) {
      const evt = r.typeBillet?.evenement;
      if (!evt?.id) continue;
      const ligne = parEvenement.get(evt.id) ?? { evenementId: evt.id, titre: evt.titre, valeur: 0 };
      ligne.valeur += r.quantite ?? 0;
      parEvenement.set(evt.id, ligne);
    }
    return [...parEvenement.values()].sort((a, b) => b.valeur - a.valeur).slice(0, 5);
  }

  /** Chiffre d'affaires par événement (paiements au statut PAYE). */
  private calculerChiffres(paiements: Paiement[]): LigneStat[] {
    const parEvenement = new Map<number, LigneStat>();
    for (const p of paiements.filter((x) => x.statut === 'PAYE')) {
      const evt = p.reservation?.typeBillet?.evenement;
      if (!evt?.id) continue;
      const ligne = parEvenement.get(evt.id) ?? { evenementId: evt.id, titre: evt.titre, valeur: 0 };
      ligne.valeur += Number(p.montant ?? 0);
      parEvenement.set(evt.id, ligne);
    }
    return [...parEvenement.values()].sort((a, b) => b.valeur - a.valeur);
  }

  get totalChiffreAffaires(): number {
    return this.chiffres.reduce((somme, c) => somme + c.valeur, 0);
  }

  rechercher(): void {
    if (!this.titre.trim()) {
      return;
    }
    this.rechercheEnCours = true;
    this.erreur = '';
    this.evenementService.rechercherParTitre(this.titre.trim()).subscribe({
      next: (liste) => {
        this.resultats = liste;
        this.rechercheEnCours = false;
      },
      error: (err) => {
        this.erreur = messageErreur(err, 'La recherche');
        this.resultats = null;
        this.rechercheEnCours = false;
      }
    });
  }
}
