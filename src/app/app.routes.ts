import { Routes } from '@angular/router';
import { AccueilComponent } from './components/accueil/accueil.component';
import { EvenementListComponent } from './components/evenement-list/evenement-list.component';
import { EvenementFormComponent } from './components/evenement-form/evenement-form.component';
import { EvenementDetailComponent } from './components/evenement-detail/evenement-detail.component';
import { CategorieListComponent } from './components/categorie-list/categorie-list.component';
import { CategorieFormComponent } from './components/categorie-form/categorie-form.component';
import { LieuListComponent } from './components/lieu-list/lieu-list.component';
import { LieuFormComponent } from './components/lieu-form/lieu-form.component';
import { TagListComponent } from './components/tag-list/tag-list.component';
import { TypeBilletListComponent } from './components/type-billet-list/type-billet-list.component';
import { TypeBilletFormComponent } from './components/type-billet-form/type-billet-form.component';
import { UtilisateurListComponent } from './components/utilisateur-list/utilisateur-list.component';
import { UtilisateurFormComponent } from './components/utilisateur-form/utilisateur-form.component';
import { UtilisateurDetailComponent } from './components/utilisateur-detail/utilisateur-detail.component';
import { ReservationListComponent } from './components/reservation-list/reservation-list.component';
import { ReservationFormComponent } from './components/reservation-form/reservation-form.component';
import { PaiementListComponent } from './components/paiement-list/paiement-list.component';
import { PaiementFormComponent } from './components/paiement-form/paiement-form.component';
import { NotFoundComponent } from './components/not-found/not-found.component';

export const routes: Routes = [
  { path: '', component: AccueilComponent, title: 'Accueil' },

  { path: 'evenements', component: EvenementListComponent, title: 'Événements' },
  { path: 'evenements/new', component: EvenementFormComponent, title: 'Nouvel événement' },
  { path: 'evenements/:id', component: EvenementDetailComponent, title: 'Détails événement' },
  { path: 'evenements/:id/edit', component: EvenementFormComponent, title: 'Modifier événement' },

  { path: 'categories', component: CategorieListComponent, title: 'Catégories' },
  { path: 'categories/new', component: CategorieFormComponent, title: 'Nouvelle catégorie' },
  { path: 'categories/:id/edit', component: CategorieFormComponent, title: 'Modifier catégorie' },

  { path: 'lieux', component: LieuListComponent, title: 'Lieux' },
  { path: 'lieux/new', component: LieuFormComponent, title: 'Nouveau lieu' },
  { path: 'lieux/:id/edit', component: LieuFormComponent, title: 'Modifier lieu' },

  { path: 'tags', component: TagListComponent, title: 'Tags' },

  { path: 'types-billets', component: TypeBilletListComponent, title: 'Types de billets' },
  { path: 'types-billets/new', component: TypeBilletFormComponent, title: 'Nouveau type de billet' },
  { path: 'types-billets/:id/edit', component: TypeBilletFormComponent, title: 'Modifier type de billet' },

  { path: 'utilisateurs', component: UtilisateurListComponent, title: 'Utilisateurs' },
  { path: 'utilisateurs/new', component: UtilisateurFormComponent, title: 'Nouvel utilisateur' },
  { path: 'utilisateurs/:id', component: UtilisateurDetailComponent, title: 'Détails utilisateur' },
  { path: 'utilisateurs/:id/edit', component: UtilisateurFormComponent, title: 'Modifier utilisateur' },

  { path: 'reservations', component: ReservationListComponent, title: 'Réservations' },
  { path: 'reservations/new', component: ReservationFormComponent, title: 'Nouvelle réservation' },
  { path: 'reservations/:id/edit', component: ReservationFormComponent, title: 'Modifier réservation' },

  { path: 'paiements', component: PaiementListComponent, title: 'Paiements' },
  { path: 'paiements/new', component: PaiementFormComponent, title: 'Payer une réservation' },
  { path: 'paiements/:id/edit', component: PaiementFormComponent, title: 'Modifier paiement' },

  { path: '**', component: NotFoundComponent, title: 'Page introuvable' }
];
