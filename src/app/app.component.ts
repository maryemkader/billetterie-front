import { Component } from '@angular/core';
import { RouterLink, RouterLinkActive, RouterOutlet } from '@angular/router';

@Component({
  selector: 'app-root',
  standalone: true,
  imports: [RouterOutlet, RouterLink, RouterLinkActive],
  templateUrl: './app.component.html',
  styleUrl: './app.component.css'
})
export class AppComponent {
  titre = 'Billetterie';
  annee = new Date().getFullYear();

  liens = [
    { chemin: '/evenements', libelle: 'Événements' },
    { chemin: '/types-billets', libelle: 'Billets' },
    { chemin: '/reservations', libelle: 'Réservations' },
    { chemin: '/paiements', libelle: 'Paiements' },
    { chemin: '/utilisateurs', libelle: 'Utilisateurs' },
    { chemin: '/categories', libelle: 'Catégories' },
    { chemin: '/lieux', libelle: 'Lieux' },
    { chemin: '/tags', libelle: 'Tags' }
  ];
}
