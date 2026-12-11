import { Component, OnInit } from '@angular/core';
import { RouterLink } from '@angular/router';
import { CategorieService } from '../../service/categorie.service';
import { Categorie } from '../../model/categorie';
import { messageErreur } from '../../service/http-error';
import { TronquerPipe } from '../../pipes/tronquer.pipe';
import { AlertMessageComponent } from '../alert-message/alert-message.component';

@Component({
  selector: 'app-categorie-list',
  standalone: true,
  imports: [RouterLink, TronquerPipe, AlertMessageComponent],
  templateUrl: './categorie-list.component.html'
})
export class CategorieListComponent implements OnInit {
  categories: Categorie[] = [];
  chargement = true;
  erreur = '';
  succes = '';

  constructor(private categorieService: CategorieService) {}

  // ngOnInit : chargement des données une fois le composant initialisé
  ngOnInit(): void {
    this.categorieService.getAll().subscribe({
      next: (data) => {
        this.categories = data;
        this.chargement = false;
      },
      error: (err) => {
        this.erreur = messageErreur(err, 'Le chargement des catégories');
        this.chargement = false;
      }
    });
  }

  supprimer(categorie: Categorie): void {
    if (!confirm(`Supprimer la catégorie « ${categorie.nom} » ?`)) {
      return;
    }
    this.categorieService.delete(categorie.id!).subscribe({
      next: () => {
        this.categories = this.categories.filter((c) => c.id !== categorie.id);
        this.succes = `Catégorie « ${categorie.nom} » supprimée.`;
      },
      error: (err) => (this.erreur = messageErreur(err, 'La suppression'))
    });
  }
}
