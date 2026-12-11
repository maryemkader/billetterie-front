import { Component, OnInit } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { Router, RouterLink } from '@angular/router';
import { EvenementService } from '../../service/evenement.service';
import { CategorieService } from '../../service/categorie.service';
import { Evenement } from '../../model/evenement';
import { Categorie } from '../../model/categorie';
import { StatutTemporel } from '../../model/enums';
import { statutTemporel } from '../../service/date-utils';
import { messageErreur } from '../../service/http-error';
import { StatutLabelPipe } from '../../pipes/statut-label.pipe';
import { AlertMessageComponent } from '../alert-message/alert-message.component';
import { EvenementCardComponent } from '../evenement-card/evenement-card.component';
import { EvenementStatsComponent } from '../evenement-stats/evenement-stats.component';

/** Composant PARENT : liste des événements, transmet chaque événement à app-evenement-card. */
@Component({
  selector: 'app-evenement-list',
  standalone: true,
  imports: [FormsModule, RouterLink, StatutLabelPipe, AlertMessageComponent, EvenementCardComponent, EvenementStatsComponent],
  templateUrl: './evenement-list.component.html'
})
export class EvenementListComponent implements OnInit {
  evenements: Evenement[] = [];
  categories: Categorie[] = [];
  periodes: StatutTemporel[] = ['A_VENIR', 'EN_COURS', 'TERMINE'];

  filtrePeriode: StatutTemporel | '' = '';
  filtreCategorie: number | null = null;
  selection: Evenement | null = null;

  chargement = true;
  erreur = '';
  succes = '';

  constructor(
    private evenementService: EvenementService,
    private categorieService: CategorieService,
    private router: Router
  ) {}

  ngOnInit(): void {
    this.categorieService.getAll().subscribe({
      next: (data) => (this.categories = data),
      error: () => (this.categories = [])
    });
    this.charger();
  }

  charger(): void {
    this.chargement = true;
    this.erreur = '';
    const requete = this.filtreCategorie
      ? this.evenementService.getByCategorie(this.filtreCategorie)   // GET /api/evenements/categorie/{id}
      : this.evenementService.getAll();
    requete.subscribe({
      next: (data) => {
        this.evenements = data;
        this.chargement = false;
      },
      error: (err) => {
        this.erreur = messageErreur(err, 'Le chargement des événements');
        this.evenements = [];
        this.chargement = false;
      }
    });
  }

  /** Filtre local par période (le filtre catégorie est fait par le backend). */
  get evenementsFiltres(): Evenement[] {
    return this.filtrePeriode
      ? this.evenements.filter((e) => statutTemporel(e.dateDebut, e.dateFin) === this.filtrePeriode)
      : this.evenements;
  }

  // ----- Réactions aux événements émis par l'enfant (@Output) -----

  onSelectionner(evenement: Evenement): void {
    this.selection = this.selection?.id === evenement.id ? null : evenement;
  }

  onSupprimer(evenement: Evenement): void {
    if (!confirm(`Supprimer l'événement « ${evenement.titre} » ?`)) {
      return;
    }
    this.evenementService.delete(evenement.id!).subscribe({
      next: () => {
        // splice = mutation du tableau : détectée par ngDoCheck dans app-evenement-stats
        const index = this.evenements.findIndex((e) => e.id === evenement.id);
        if (index >= 0) {
          this.evenements.splice(index, 1);
        }
        if (this.selection?.id === evenement.id) {
          this.selection = null;
        }
        this.succes = `L'événement « ${evenement.titre} » a été supprimé.`;
      },
      // En cas d'erreur (ex. billets liés à l'événement) la liste n'est pas modifiée
      error: (err) => (this.erreur = messageErreur(err, 'La suppression'))
    });
  }

  voirDetails(): void {
    if (this.selection) {
      this.router.navigate(['/evenements', this.selection.id]);
    }
  }
}
