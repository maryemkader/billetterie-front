import { Component, OnInit } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { RouterLink } from '@angular/router';
import { UtilisateurService } from '../../service/utilisateur.service';
import { Utilisateur } from '../../model/utilisateur';
import { messageErreur } from '../../service/http-error';
import { AlertMessageComponent } from '../alert-message/alert-message.component';

@Component({
  selector: 'app-utilisateur-list',
  standalone: true,
  imports: [FormsModule, RouterLink, AlertMessageComponent],
  templateUrl: './utilisateur-list.component.html'
})
export class UtilisateurListComponent implements OnInit {
  utilisateurs: Utilisateur[] = [];
  recherche = '';
  chargement = true;
  erreur = '';
  succes = '';

  constructor(private utilisateurService: UtilisateurService) {}

  ngOnInit(): void {
    this.utilisateurService.getAll().subscribe({
      next: (data) => {
        this.utilisateurs = data;
        this.chargement = false;
      },
      error: (err) => {
        this.erreur = messageErreur(err, 'Le chargement des utilisateurs');
        this.chargement = false;
      }
    });
  }

  get utilisateursFiltres(): Utilisateur[] {
    const r = this.recherche.trim().toLowerCase();
    return r
      ? this.utilisateurs.filter((u) => `${u.prenom ?? ''} ${u.nom ?? ''} ${u.email ?? ''}`.toLowerCase().includes(r))
      : this.utilisateurs;
  }

  supprimer(utilisateur: Utilisateur): void {
    if (!confirm(`Supprimer l'utilisateur « ${utilisateur.prenom} ${utilisateur.nom} » ?`)) {
      return;
    }
    this.utilisateurService.delete(utilisateur.id!).subscribe({
      next: () => {
        this.utilisateurs = this.utilisateurs.filter((u) => u.id !== utilisateur.id);
        this.succes = `Utilisateur « ${utilisateur.nom} » supprimé.`;
      },
      error: (err) => (this.erreur = messageErreur(err, 'La suppression'))   // échoue si l'utilisateur a des réservations
    });
  }
}
