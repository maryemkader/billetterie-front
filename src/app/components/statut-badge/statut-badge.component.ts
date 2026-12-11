import { Component, Input, OnChanges, SimpleChanges } from '@angular/core';
import { NgClass } from '@angular/common';
import { StatutLabelPipe } from '../../pipes/statut-label.pipe';

/**
 * Badge coloré représentant un statut (événement, réservation, paiement).
 *
 * ngOnChanges : la couleur du badge dépend de l'@Input "statut".
 * Quand le parent change le statut (ex. paiement modifié, réservation payée),
 * ngOnChanges recalcule la classe CSS sans recharger le composant.
 */
@Component({
  selector: 'app-statut-badge',
  standalone: true,
  imports: [NgClass, StatutLabelPipe],
  template: `<span class="badge" [ngClass]="classeCss">{{ statut | statutLabel }}</span>`
})
export class StatutBadgeComponent implements OnChanges {
  @Input() statut: string | undefined;
  classeCss = 'badge-gris';

  ngOnChanges(changes: SimpleChanges): void {
    if (changes['statut']) {
      this.classeCss = this.calculerClasse(this.statut);
    }
  }

  private calculerClasse(statut: string | undefined): string {
    switch (statut) {
      case 'A_VENIR':
      case 'PAYE':
      case 'PAYEE':
        return 'badge-vert';
      case 'EN_COURS':
      case 'REMBOURSE':
        return 'badge-bleu';
      case 'EN_ATTENTE':
      case 'NON_PAYEE':
        return 'badge-orange';
      case 'ECHOUE':
        return 'badge-rouge';
      default:
        return 'badge-gris';
    }
  }
}
