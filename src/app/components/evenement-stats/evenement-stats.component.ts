import { Component, DoCheck, Input } from '@angular/core';
import { Evenement } from '../../model/evenement';
import { statutTemporel } from '../../service/date-utils';

/**
 * Composant enfant affichant des compteurs sur la liste d'événements.
 *
 * ngDoCheck : le parent supprime les événements avec splice() -> le tableau
 * est MUTÉ (même référence), donc ngOnChanges n'est PAS déclenché.
 * ngDoCheck permet de détecter ce changement et de recalculer les compteurs.
 */
@Component({
  selector: 'app-evenement-stats',
  standalone: true,
  template: `
    <div class="stats">
      <div class="stat"><span>{{ total }}</span>événement(s)</div>
      <div class="stat"><span>{{ aVenir }}</span>à venir</div>
      <div class="stat"><span>{{ enCours }}</span>en cours</div>
      <div class="stat"><span>{{ termines }}</span>terminé(s)</div>
    </div>
  `
})
export class EvenementStatsComponent implements DoCheck {
  @Input() evenements: Evenement[] = [];

  total = 0;
  aVenir = 0;
  enCours = 0;
  termines = 0;
  private empreintePrecedente = '';

  ngDoCheck(): void {
    // Empreinte légère : on ne recalcule que si la liste a réellement changé
    const empreinte = this.evenements.map((e) => `${e.id}:${e.dateDebut}:${e.dateFin}`).join('|');
    if (empreinte !== this.empreintePrecedente) {
      this.empreintePrecedente = empreinte;
      this.recalculer();
    }
  }

  private recalculer(): void {
    const statuts = this.evenements.map((e) => statutTemporel(e.dateDebut, e.dateFin));
    this.total = statuts.length;
    this.aVenir = statuts.filter((s) => s === 'A_VENIR').length;
    this.enCours = statuts.filter((s) => s === 'EN_COURS').length;
    this.termines = statuts.filter((s) => s === 'TERMINE').length;
  }
}
