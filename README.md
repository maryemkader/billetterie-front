# Billetterie – Frontend Angular (DS2)

Frontend Angular du mini-projet **Billetterie** (DS1 : API REST Spring Boot).
L'application consomme les API REST existantes du backend `billetterie` (port 8080) et met en œuvre les notions vues en cours (chapitres 4 et 5).

## 1. Contexte métier

Plateforme de **billetterie en ligne** : des organisateurs publient des **événements** (concerts, conférences, matchs…) dans des **lieux**, classés par **catégorie** et **tags**, avec plusieurs **types de billets** (Standard, VIP, Étudiant…). Des **utilisateurs** réservent des billets puis **paient** leur réservation.

| Entité | Rôle | Écrans Angular |
|---|---|---|
| Événement | Entité centrale (ManyToOne catégorie/lieu, ManyToMany tags) | liste (cartes), détails, ajout, modification |
| Catégorie | Classement des événements | liste, ajout, modification |
| Lieu | Salle / stade / théâtre | liste (filtre ville), ajout, modification |
| Tag | Mot-clé (jazz, plein air…) | liste + formulaire *template-driven* (ajout/modification) |
| Type de billet | Prix + stock d'un événement | liste (filtre événement), ajout, modification |
| Utilisateur | Client | liste, détails (+ réservations par statut), ajout, modification |
| Réservation | Billets réservés (stock décrémenté, montant calculé par le serveur) | liste, ajout, modification de la quantité, annulation |
| Paiement | Paiement d'une réservation (montant exact → réservation confirmée) | liste, paiement, modification de la méthode |

Les **règles métier du backend** sont reflétées dans l'interface : seules les réservations *En attente* sont modifiables/payables, la quantité est limitée au stock, le montant payé doit être exact, une réservation confirmée doit être annulée avant suppression, le mot de passe n'est jamais renvoyé par l'API (il doit être ressaisi en modification).

## 2. Routes Angular (`src/app/app.routes.ts`)

| Route | Composant | Vue |
|---|---|---|
| `/` | `AccueilComponent` | Tableau de bord : top 5, chiffre d'affaires, recherches |
| `/evenements` | `EvenementListComponent` | Liste |
| `/evenements/new` | `EvenementFormComponent` | Ajout |
| `/evenements/:id` | `EvenementDetailComponent` | Détails + billets |
| `/evenements/:id/edit` | `EvenementFormComponent` | Modification |
| `/categories`, `/categories/new`, `/categories/:id/edit` | `CategorieList/Form` | Liste, ajout, modification |
| `/lieux`, `/lieux/new`, `/lieux/:id/edit` | `LieuList/Form` | Liste, ajout, modification |
| `/tags` | `TagListComponent` | Liste + ajout/modification |
| `/types-billets`, `/types-billets/new`, `/types-billets/:id/edit` | `TypeBilletList/Form` | `new?evenementId=` pré-sélectionne l'événement |
| `/utilisateurs`, `/utilisateurs/new`, `/utilisateurs/:id`, `/utilisateurs/:id/edit` | `UtilisateurList/Form/Detail` | Liste, ajout, détails, modification |
| `/reservations`, `/reservations/new`, `/reservations/:id/edit` | `ReservationList/Form` | `new?typeBilletId=&utilisateurId=` pré-remplit |
| `/paiements`, `/paiements/new`, `/paiements/:id/edit` | `PaiementList/Form` | `new?reservationId=` pré-remplit |
| `**` | `NotFoundComponent` | Page introuvable |

## 3. Configuration de la connexion au backend

1. **URL de l'API** : `src/environments/environment.ts`
   ```ts
   export const environment = { apiUrl: 'http://localhost:8080/api' };
   ```
   Chaque service construit son URL à partir de cette base (ex. `CategorieService` → `http://localhost:8080/api/categories`).

2. **HttpClient** est fourni dans `src/app/app.config.ts` avec `provideHttpClient()`.

3. **CORS (obligatoire)** : le navigateur bloque les appels de `localhost:4200` vers `localhost:8080` si le backend ne l'autorise pas.
   Copier `backend-cors/CorsConfig.java` dans le projet Spring Boot :
   `src/main/java/com/maryem/billetterie/config/CorsConfig.java`, puis redémarrer le backend.

### Correspondance des endpoints

| Service Angular | Endpoints consommés |
|---|---|
| `CategorieService` | `GET/POST /api/categories`, `GET/PUT/DELETE /api/categories/{id}` |
| `LieuService` | CRUD `/api/lieux` + `GET /api/lieux?ville=` |
| `TagService` | CRUD `/api/tags` |
| `EvenementService` | CRUD `/api/evenements` + `/recherche`, `/mot-cle`, `/categorie/{id}`, `/top`, `/chiffre-affaires` |
| `TypeBilletService` | CRUD `/api/types-billets` + `/evenement/{id}` |
| `UtilisateurService` | CRUD `/api/utilisateurs` |
| `ReservationService` | CRUD `/api/reservations` + `/utilisateur/{id}?statut=`, `POST /{id}/annuler` |
| `PaiementService` | CRUD `/api/paiements` (`POST` = payer) |

Les relations sont envoyées sous la forme `{ "id": x }` (format attendu par le backend) et les dates au format `yyyy-MM-ddTHH:mm:ss`.

## 4. Lancement

Prérequis : Node.js 18.19+ (ou 20/22), Angular CLI 19, backend démarré sur le port 8080 (MySQL actif).

```bash
npm install
ng serve        # ou npm start
```
Puis ouvrir http://localhost:4200.

> Si vous préférez générer le squelette avec votre propre version d'Angular : `ng new billetterie-front --standalone`, puis copier le dossier `src/` de ce dépôt.

## 5. Structure du projet

```
src/app/
├─ components/
│  ├─ accueil/                 tableau de bord (requêtes personnalisées)
│  ├─ alert-message/           enfant réutilisable : @Input message/type, @Output fermer
│  ├─ statut-badge/            badge de statut (ngOnChanges + ngClass)
│  ├─ evenement-list/          PARENT : liste des événements
│  ├─ evenement-card/          ENFANT : @Input evenement, @Output supprimer / selectionner
│  ├─ evenement-stats/         compteurs (ngDoCheck)
│  ├─ evenement-detail/        détails + billets (ngOnDestroy)
│  ├─ evenement-form/          formulaire réactif ajout / modification
│  ├─ categorie-list/ categorie-form/
│  ├─ lieu-list/ lieu-form/
│  ├─ tag-list/                formulaire template-driven (ngModel)
│  ├─ type-billet-list/ type-billet-form/
│  ├─ utilisateur-list/ utilisateur-form/ utilisateur-detail/
│  ├─ reservation-list/ reservation-form/
│  ├─ paiement-list/ paiement-form/
│  └─ not-found/
├─ model/                      interfaces TypeScript = entités du backend (+ enums, ApiError)
├─ service/                    un service HttpClient par entité + http-error.ts + date-utils.ts
├─ pipes/                      pipes personnalisés : statutLabel, tronquer
├─ app.routes.ts
├─ app.config.ts
└─ app.component.(ts|html|css)
```

## 6. Notions du cours → où les trouver

| Exigence | Implémentation |
|---|---|
| **Routing** | `app.routes.ts`, `routerLink`, `routerLinkActive` (navbar), `Router.navigate()` après enregistrement, `ActivatedRoute` (`paramMap`, `queryParamMap`), route `**` |
| **Interpolation** | `{{ evenement.titre }}`, `{{ titre }}`, etc. |
| **Property binding** | `[routerLink]`, `[disabled]="form.invalid \|\| enCours"`, `[evenement]="evt"`, `[type]` (afficher mot de passe), `[class.invalide]` |
| **Event binding** | `(click)`, `(ngSubmit)`, `(change)`, `(ngModelChange)`, `(supprimer)="onSupprimer($event)"` |
| **Two-way binding** | `[(ngModel)]` : recherches de l'accueil, filtres des listes, formulaire des tags |
| **Directives structurelles** | `@if / @else if / @else`, `@for … @empty`, `@switch / @case` (actions des réservations) |
| **Directives attributives** | `ngClass` (badges, alertes, stock), `ngStyle` (bordure des cartes événement) |
| **@Input / @Output / EventEmitter** | `EvenementCardComponent` (enfant de `EvenementListComponent`) ; `AlertMessageComponent` (`fermer`) ; `StatutBadgeComponent`, `EvenementStatsComponent` (`@Input`) |
| **Pipes standards** | `date`, `currency:'TND'`, `uppercase`, `lowercase`, `number` (locale `fr`) |
| **Pipes personnalisés** | `statutLabel` (`EN_ATTENTE` → « En attente »), `tronquer:90` |
| **ngOnInit** | chargement des données dans tous les composants liste/formulaire |
| **ngOnChanges** | `StatutBadgeComponent` : recalcule la couleur quand l'`@Input statut` change (ex. après annulation) |
| **ngDoCheck** | `EvenementStatsComponent` : le parent supprime avec `splice()` (mutation, même référence) → `ngOnChanges` ne se déclenche pas, `ngDoCheck` détecte le changement |
| **ngOnDestroy** | `EvenementDetailComponent` (abonnement `paramMap`), `ReservationForm` / `PaiementForm` (abonnements `valueChanges`) → désabonnement |
| **Formulaires réactifs** | `FormBuilder`, `FormGroup`, `Validators` (required, minLength, maxLength, min, email, pattern), validateurs personnalisés (date future, date de fin > date de début, mots de passe identiques, montant exact) |
| **Formulaire template-driven** | `TagListComponent` (`#tagForm="ngForm"`, `#nom="ngModel"`) |
| **Messages d'erreur** | sous chaque champ (front) + erreurs par champ renvoyées par le backend (`ApiError.details`) |
| **Gestion des erreurs HTTP** | `service/http-error.ts` : serveur injoignable (0), 400 (détails), 404 (« introuvable »), 409 (conflit). Les listes ne sont modifiées qu'après succès ; les formulaires conservent la saisie et réactivent le bouton en cas d'échec ; affichage « … introuvable » quand un id n'existe pas |
