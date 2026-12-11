import { Component, OnInit } from '@angular/core';
import { FormBuilder, FormGroup, ReactiveFormsModule, Validators } from '@angular/forms';
import { ActivatedRoute, Router, RouterLink } from '@angular/router';
import { TypeBilletService } from '../../service/type-billet.service';
import { EvenementService } from '../../service/evenement.service';
import { TypeBillet } from '../../model/type-billet';
import { Evenement } from '../../model/evenement';
import { estIntrouvable, messageErreur } from '../../service/http-error';
import { AlertMessageComponent } from '../alert-message/alert-message.component';

@Component({
  selector: 'app-type-billet-form',
  standalone: true,
  imports: [ReactiveFormsModule, RouterLink, AlertMessageComponent],
  templateUrl: './type-billet-form.component.html'
})
export class TypeBilletFormComponent implements OnInit {
  billetForm: FormGroup;
  billetId: number | null = null;
  evenements: Evenement[] = [];
  chargement = true;
  enCours = false;
  introuvable = false;
  erreur = '';

  constructor(
    private fb: FormBuilder,
    private route: ActivatedRoute,
    private router: Router,
    private typeBilletService: TypeBilletService,
    private evenementService: EvenementService
  ) {
    this.billetForm = this.fb.group({
      nom: ['', [Validators.required, Validators.maxLength(80)]],
      prix: [null as number | null, [Validators.required, Validators.min(0.001)]],
      quantiteDisponible: [null as number | null, [Validators.required, Validators.min(0), Validators.pattern('^[0-9]+$')]],
      evenementId: [null as number | null, Validators.required]
    });
  }

  ngOnInit(): void {
    const idParam = this.route.snapshot.paramMap.get('id');
    this.billetId = idParam ? +idParam : null;
    // Pré-sélection de l'événement depuis la page de détails : /types-billets/new?evenementId=3
    const evenementParam = this.route.snapshot.queryParamMap.get('evenementId');
    if (evenementParam) {
      this.billetForm.patchValue({ evenementId: +evenementParam });
    }

    this.evenementService.getAll().subscribe({
      next: (data) => {
        this.evenements = data;
        if (this.billetId) {
          this.chargerBillet(this.billetId);
        } else {
          this.chargement = false;
        }
      },
      error: (err) => {
        this.erreur = messageErreur(err, 'Le chargement des événements');
        this.chargement = false;
      }
    });
  }

  private chargerBillet(id: number): void {
    this.typeBilletService.getById(id).subscribe({
      next: (b) => {
        // Le backend renvoie une réponse vide (null) quand l'id n'existe pas
        if (!b) {
          this.introuvable = true;
          this.chargement = false;
          return;
        }
        this.billetForm.patchValue({
          nom: b.nom,
          prix: b.prix,
          quantiteDisponible: b.quantiteDisponible,
          evenementId: b.evenement?.id ?? null
        });
        this.chargement = false;
      },
      error: (err) => {
        this.chargement = false;
        this.introuvable = estIntrouvable(err);
        if (!this.introuvable) this.erreur = messageErreur(err, 'Le chargement');
      }
    });
  }

  champInvalide(nom: string): boolean {
    const champ = this.billetForm.get(nom);
    return !!champ && champ.invalid && (champ.touched || champ.dirty);
  }

  saveBillet(): void {
    if (this.billetForm.invalid) {
      this.billetForm.markAllAsTouched();
      return;
    }
    const v = this.billetForm.value;
    const billet: TypeBillet = {
      nom: v.nom.trim(),
      prix: Number(v.prix),
      quantiteDisponible: Number(v.quantiteDisponible),
      evenement: { id: v.evenementId } as Evenement
    };
    this.enCours = true;
    this.erreur = '';
    const requete = this.billetId
      ? this.typeBilletService.update(this.billetId, billet)
      : this.typeBilletService.add(billet);
    requete.subscribe({
      next: () => this.router.navigate(['/evenements', v.evenementId]),
      error: (err) => {
        this.enCours = false;
        this.erreur = messageErreur(err, 'L\'enregistrement');
      }
    });
  }
}
