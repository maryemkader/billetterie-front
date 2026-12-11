import { Component, EventEmitter, Input, Output } from '@angular/core';
import { DatePipe, NgStyle } from '@angular/common';
import { RouterLink } from '@angular/router';
import { Evenement } from '../../model/evenement';
import { StatutTemporel } from '../../model/enums';
import { statutTemporel } from '../../service/date-utils';
import { TronquerPipe } from '../../pipes/tronquer.pipe';
import { StatutBadgeComponent } from '../statut-badge/statut-badge.component';

/**
 * Composant ENFANT : affiche un événement.
 *  - @Input  evenement : reçu du parent (EvenementListComponent)
 *  - @Output supprimer : notifie le parent que l'utilisateur veut supprimer l'événement
 *  - @Output selectionner : notifie le parent qu'un événement a été choisi
 */
@Component({
  selector: 'app-evenement-card',
  standalone: true,
  imports: [DatePipe, NgStyle, RouterLink, TronquerPipe, StatutBadgeComponent],
  templateUrl: './evenement-card.component.html'
})
export class EvenementCardComponent {
  @Input({ required: true }) evenement!: Evenement;
  @Input() selectionne = false;
  @Output() supprimer = new EventEmitter<Evenement>();
  @Output() selectionner = new EventEmitter<Evenement>();

  get statut(): StatutTemporel {
    return statutTemporel(this.evenement.dateDebut, this.evenement.dateFin);
  }

  /** Couleur de la bordure selon le statut (utilisée avec ngStyle). */
  get couleurBordure(): string {
    return this.statut === 'TERMINE' ? '#9aa3b5' : this.statut === 'EN_COURS' ? '#2f9e44' : '#3d5af1';
  }

  onSupprimer(event: MouseEvent): void {
    event.stopPropagation();
    this.supprimer.emit(this.evenement);
  }

  onSelectionner(): void {
    this.selectionner.emit(this.evenement);
  }
}
