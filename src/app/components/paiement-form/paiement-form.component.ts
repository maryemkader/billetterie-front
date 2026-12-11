import { Component, OnDestroy, OnInit } from '@angular/core';
import { CurrencyPipe } from '@angular/common';
import { FormBuilder, FormGroup, ReactiveFormsModule, Validators } from '@angular/forms';
import { ActivatedRoute, Router, RouterLink } from '@angular/router';
import { Subscription, forkJoin } from 'rxjs';
import { PaiementService } from '../../service/paiement.service';
import { ReservationService } from '../../service/reservation.service';
import { Paiement } from '../../model/paiement';
import { Reservation } from '../../model/reservation';
import { MODES_PAIEMENT, STATUTS_PAIEMENT } from '../../model/enums';
import { estIntrouvable, messageErreur } from '../../service/http-error';
import { maintenantApi } from '../../service/date-utils';
import { StatutLabelPipe } from '../../pipes/statut-label.pipe';
import { AlertMessageComponent } from '../alert-message/alert-message.component';

@Component({
  selector: 'app-paiement-form',
  standalone: true,
  imports: [CurrencyPipe, ReactiveFormsModule, RouterLink, StatutLabelPipe, AlertMessageComponent],
  templateUrl: './paiement-form.component.html'
})
export class PaiementFormComponent implements OnInit, OnDestroy {
  paiementForm: FormGroup;
  paiementId: number | null = null;
  paiementActuel: Paiement | null = null;
  reservationsSansPaiement: Reservation[] = [];
  reservationChoisie: Reservation | null = null;
  modes = [...MODES_PAIEMENT];
  statuts = [...STATUTS_PAIEMENT];

  chargement = true;
  enCours = false;
  introuvable = false;
  erreur = '';
  private souscription = new Subscription();

  constructor(
    private fb: FormBuilder,
    private route: ActivatedRoute,
    private router: Router,
    private paiementService: PaiementService,
    private reservationService: ReservationService
  ) {
    this.paiementForm = this.fb.group({
      reservationId: [null as number | null, Validators.required],
      montant: [null as number | null, [Validators.required, Validators.min(0.001)]],
      modePaiement: ['CARTE', Validators.required],
      statut: ['PAYE', Validators.required]
    });
  }

  /** Montant attendu = prix du billet x quantité réservée. */
  get montantAttendu(): number | null {
    const r = this.reservationChoisie;
    return r?.typeBillet ? Number(r.typeBillet.prix) * (r.quantite ?? 0) : null;
  }

  get montantDifferent(): boolean {
    const m = this.paiementForm.get('montant')?.value;
    return this.montantAttendu !== null && m !== null && m !== '' && Number(m) !== this.montantAttendu;
  }

  ngOnInit(): void {
    const idParam = this.route.snapshot.paramMap.get('id');
    this.paiementId = idParam ? +idParam : null;
    if (this.paiementId) {
      this.chargerPaiement(this.paiementId);
      return;
    }

    // Création : quand la réservation change, on pré-remplit le montant
    this.souscription.add(
      this.paiementForm.get('reservationId')!.valueChanges.subscribe((id: number | null) => {
        this.reservationChoisie = this.reservationsSansPaiement.find((r) => r.id === id) ?? null;
        if (this.montantAttendu !== null) {
          this.paiementForm.patchValue({ montant: this.montantAttendu });
        }
      })
    );

    // Une réservation ne peut avoir qu'un seul paiement (OneToOne, reservation_id unique)
    forkJoin({
      reservations: this.reservationService.getAll(),
      paiements: this.paiementService.getAll()
    }).subscribe({
      next: ({ reservations, paiements }) => {
        const dejaPayees = new Set(paiements.map((p) => p.reservation?.id));
        this.reservationsSansPaiement = reservations.filter((r) => !dejaPayees.has(r.id));
        const reservationParam = this.route.snapshot.queryParamMap.get('reservationId');
        if (reservationParam) {
          this.paiementForm.patchValue({ reservationId: +reservationParam });
          if (!this.reservationChoisie) {
            this.erreur = `La réservation n°${reservationParam} n'existe pas ou a déjà un paiement.`;
          }
        }
        this.chargement = false;
      },
      error: (err) => {
        this.erreur = messageErreur(err, 'Le chargement des réservations');
        this.chargement = false;
      }
    });
  }

  ngOnDestroy(): void {
    this.souscription.unsubscribe();
  }

  private chargerPaiement(id: number): void {
    this.paiementService.getById(id).subscribe({
      next: (p) => {
        this.chargement = false;
        if (!p) {
          this.introuvable = true;   // réponse vide = id inexistant
          return;
        }
        this.paiementActuel = p;
        this.reservationChoisie = p.reservation;
        // Valeurs saisies ailleurs (ex. Postman) : on les ajoute aux listes pour ne pas les perdre
        if (p.modePaiement && !this.modes.includes(p.modePaiement)) this.modes.push(p.modePaiement);
        if (p.statut && !this.statuts.includes(p.statut)) this.statuts.push(p.statut);
        this.paiementForm.patchValue({
          reservationId: p.reservation?.id ?? null,
          montant: p.montant,
          modePaiement: p.modePaiement,
          statut: p.statut
        });
        this.paiementForm.get('reservationId')?.disable();   // la réservation d'un paiement ne change pas
      },
      error: (err) => {
        this.chargement = false;
        this.introuvable = estIntrouvable(err);
        if (!this.introuvable) this.erreur = messageErreur(err, 'Le chargement');
      }
    });
  }

  champInvalide(nom: string): boolean {
    const champ = this.paiementForm.get(nom);
    return !!champ && champ.invalid && (champ.touched || champ.dirty);
  }

  savePaiement(): void {
    if (this.paiementForm.invalid) {
      this.paiementForm.markAllAsTouched();
      return;
    }
    const v = this.paiementForm.getRawValue();   // inclut le champ désactivé
    const paiement: Paiement = {
      montant: Number(v.montant),
      // création : date du jour ; modification : date d'origine (le PUT remplace tous les champs)
      datePaiement: this.paiementActuel?.datePaiement ?? maintenantApi(),
      modePaiement: v.modePaiement,
      statut: v.statut,
      reservation: { id: v.reservationId } as Reservation
    };
    this.enCours = true;
    this.erreur = '';
    const requete = this.paiementId
      ? this.paiementService.update(this.paiementId, paiement)
      : this.paiementService.add(paiement);
    requete.subscribe({
      next: () => this.router.navigate(['/paiements']),
      error: (err) => {
        this.enCours = false;
        this.erreur = messageErreur(err, 'Le paiement');
      }
    });
  }
}
