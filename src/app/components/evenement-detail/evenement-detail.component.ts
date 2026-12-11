import { Component, OnDestroy, OnInit } from '@angular/core';
import { CurrencyPipe, DatePipe, NgClass } from '@angular/common';
import { ActivatedRoute, Router, RouterLink } from '@angular/router';
import { Subscription } from 'rxjs';
import { EvenementService } from '../../service/evenement.service';
import { TypeBilletService } from '../../service/type-billet.service';
import { Evenement } from '../../model/evenement';
import { TypeBillet } from '../../model/type-billet';
import { StatutTemporel } from '../../model/enums';
import { estIntrouvable, messageErreur } from '../../service/http-error';
import { statutTemporel } from '../../service/date-utils';
import { AlertMessageComponent } from '../alert-message/alert-message.component';
import { StatutBadgeComponent } from '../statut-badge/statut-badge.component';

@Component({
  selector: 'app-evenement-detail',
  standalone: true,
  imports: [CurrencyPipe, DatePipe, NgClass, RouterLink, AlertMessageComponent, StatutBadgeComponent],
  templateUrl: './evenement-detail.component.html'
})
export class EvenementDetailComponent implements OnInit, OnDestroy {
  evenement: Evenement | null = null;
  typesBillets: TypeBillet[] = [];
  chargement = true;
  introuvable = false;
  erreur = '';

  /**
   * ngOnDestroy : on s'abonne à paramMap (observable qui ne se termine pas tout seul).
   * Il faut se désabonner quand le composant est détruit pour éviter les fuites mémoire.
   */
  private souscription?: Subscription;

  constructor(
    private route: ActivatedRoute,
    private router: Router,
    private evenementService: EvenementService,
    private typeBilletService: TypeBilletService
  ) {}

  ngOnInit(): void {
    this.souscription = this.route.paramMap.subscribe((params) => {
      this.charger(Number(params.get('id')));
    });
  }

  ngOnDestroy(): void {
    this.souscription?.unsubscribe();
  }

  private charger(id: number): void {
    this.chargement = true;
    this.introuvable = false;
    this.evenementService.getById(id).subscribe({
      next: (evt) => {
        this.chargement = false;
        // Le backend renvoie une réponse vide (null) quand l'id n'existe pas
        if (!evt) {
          this.introuvable = true;
          this.evenement = null;
          return;
        }
        this.evenement = evt;
        this.chargerBillets(id);
      },
      error: (err) => {
        this.chargement = false;
        this.evenement = null;
        this.introuvable = estIntrouvable(err);
        if (!this.introuvable) this.erreur = messageErreur(err, 'Le chargement de l\'événement');
      }
    });
  }

  /** Le backend n'a pas d'endpoint "billets d'un événement" : on filtre la liste complète. */
  private chargerBillets(id: number): void {
    this.typeBilletService.getAll().subscribe({
      next: (data) => (this.typesBillets = data.filter((b) => b.evenement?.id === id)),
      error: (err) => (this.erreur = messageErreur(err, 'Le chargement des billets'))
    });
  }

  get statut(): StatutTemporel | undefined {
    return this.evenement ? statutTemporel(this.evenement.dateDebut, this.evenement.dateFin) : undefined;
  }

  get reservable(): boolean {
    return this.statut === 'A_VENIR' || this.statut === 'EN_COURS';
  }

  supprimer(): void {
    if (!this.evenement || !confirm(`Supprimer « ${this.evenement.titre} » ?`)) {
      return;
    }
    this.evenementService.delete(this.evenement.id!).subscribe({
      next: () => this.router.navigate(['/evenements']),
      error: (err) => (this.erreur = messageErreur(err, 'La suppression'))
    });
  }
}
