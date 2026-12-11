import { Component, OnDestroy, OnInit } from '@angular/core';
import { CurrencyPipe } from '@angular/common';
import { FormBuilder, FormGroup, ReactiveFormsModule, Validators } from '@angular/forms';
import { ActivatedRoute, Router, RouterLink } from '@angular/router';
import { Subscription, forkJoin } from 'rxjs';
import { ReservationService } from '../../service/reservation.service';
import { UtilisateurService } from '../../service/utilisateur.service';
import { TypeBilletService } from '../../service/type-billet.service';
import { Reservation } from '../../model/reservation';
import { Utilisateur } from '../../model/utilisateur';
import { TypeBillet } from '../../model/type-billet';
import { estIntrouvable, messageErreur } from '../../service/http-error';
import { maintenantApi } from '../../service/date-utils';
import { AlertMessageComponent } from '../alert-message/alert-message.component';

@Component({
  selector: 'app-reservation-form',
  standalone: true,
  imports: [CurrencyPipe, ReactiveFormsModule, RouterLink, AlertMessageComponent],
  templateUrl: './reservation-form.component.html'
})
export class ReservationFormComponent implements OnInit, OnDestroy {
  reservationForm: FormGroup;
  reservationId: number | null = null;
  reservationActuelle: Reservation | null = null;

  utilisateurs: Utilisateur[] = [];
  typesBillets: TypeBillet[] = [];
  billetChoisi: TypeBillet | null = null;
  montantEstime = 0;

  chargement = true;
  enCours = false;
  introuvable = false;
  erreur = '';

  /** Abonnement à valueChanges : fermé dans ngOnDestroy pour éviter les fuites mémoire. */
  private souscription = new Subscription();

  constructor(
    private fb: FormBuilder,
    private route: ActivatedRoute,
    private router: Router,
    private reservationService: ReservationService,
    private utilisateurService: UtilisateurService,
    private typeBilletService: TypeBilletService
  ) {
    this.reservationForm = this.fb.group({
      utilisateurId: [null as number | null, Validators.required],
      typeBilletId: [null as number | null, Validators.required],
      quantite: [1, [Validators.required, Validators.min(1), Validators.pattern('^[0-9]+$')]]
    });
  }

  ngOnInit(): void {
    const idParam = this.route.snapshot.paramMap.get('id');
    this.reservationId = idParam ? +idParam : null;

    // Recalcul du montant estimé à chaque changement du billet ou de la quantité
    this.souscription.add(this.reservationForm.valueChanges.subscribe(() => this.mettreAJourEstimation()));

    forkJoin({
      utilisateurs: this.utilisateurService.getAll(),
      typesBillets: this.typeBilletService.getAll()
    }).subscribe({
      next: ({ utilisateurs, typesBillets }) => {
        this.utilisateurs = utilisateurs;
        this.typesBillets = typesBillets;
        if (this.reservationId) {
          this.chargerReservation(this.reservationId);
        } else {
          this.preRemplir();
          this.chargement = false;
        }
      },
      error: (err) => {
        this.erreur = messageErreur(err, 'Le chargement des données');
        this.chargement = false;
      }
    });
  }

  ngOnDestroy(): void {
    this.souscription.unsubscribe();
  }

  /** Billets proposés : événement non terminé et stock > 0 (+ le billet actuel en modification). */
  get billetsProposes(): TypeBillet[] {
    const maintenant = new Date();
    return this.typesBillets.filter(
      (b) =>
        b.id === this.reservationActuelle?.typeBillet?.id ||
        (!!b.evenement && new Date(b.evenement.dateFin) > maintenant && (b.quantiteDisponible ?? 0) > 0)
    );
  }

  get quantiteMax(): number {
    return this.billetChoisi?.quantiteDisponible ?? 0;
  }

  get depasseStock(): boolean {
    return !!this.billetChoisi && Number(this.reservationForm.value.quantite) > this.quantiteMax;
  }

  private preRemplir(): void {
    // /reservations/new?typeBilletId=2&utilisateurId=1
    const q = this.route.snapshot.queryParamMap;
    const typeBilletId = q.get('typeBilletId');
    const utilisateurId = q.get('utilisateurId');
    this.reservationForm.patchValue({
      typeBilletId: typeBilletId ? +typeBilletId : null,
      utilisateurId: utilisateurId ? +utilisateurId : null
    });
  }

  private chargerReservation(id: number): void {
    this.reservationService.getById(id).subscribe({
      next: (r) => {
        this.chargement = false;
        if (!r) {
          this.introuvable = true;   // réponse vide = id inexistant
          return;
        }
        this.reservationActuelle = r;
        this.reservationForm.patchValue({
          utilisateurId: r.utilisateur?.id ?? null,
          typeBilletId: r.typeBillet?.id ?? null,
          quantite: r.quantite
        });
      },
      error: (err) => {
        this.chargement = false;
        this.introuvable = estIntrouvable(err);
        if (!this.introuvable) this.erreur = messageErreur(err, 'Le chargement');
      }
    });
  }

  private mettreAJourEstimation(): void {
    const v = this.reservationForm.value;
    this.billetChoisi = this.typesBillets.find((b) => b.id === v.typeBilletId) ?? null;
    this.montantEstime = this.billetChoisi ? Number(this.billetChoisi.prix) * (Number(v.quantite) || 0) : 0;
  }

  champInvalide(nom: string): boolean {
    const champ = this.reservationForm.get(nom);
    return !!champ && champ.invalid && (champ.touched || champ.dirty);
  }

  saveReservation(): void {
    if (this.reservationForm.invalid || this.depasseStock) {
      this.reservationForm.markAllAsTouched();
      return;
    }
    const v = this.reservationForm.value;
    const reservation: Reservation = {
      // création : date du jour ; modification : on conserve la date d'origine (le PUT remplace tous les champs)
      dateReservation: this.reservationActuelle?.dateReservation ?? maintenantApi(),
      quantite: Number(v.quantite),
      utilisateur: { id: v.utilisateurId } as Utilisateur,
      typeBillet: { id: v.typeBilletId } as TypeBillet
    };
    this.enCours = true;
    this.erreur = '';
    const requete = this.reservationId
      ? this.reservationService.update(this.reservationId, reservation)
      : this.reservationService.add(reservation);
    requete.subscribe({
      next: () => this.router.navigate(['/reservations']),
      error: (err) => {
        this.enCours = false;
        this.erreur = messageErreur(err, 'La réservation');
      }
    });
  }
}
