import { Component, OnInit } from '@angular/core';
import {
  AbstractControl, FormBuilder, FormGroup, ReactiveFormsModule, ValidationErrors, ValidatorFn, Validators
} from '@angular/forms';
import { ActivatedRoute, Router, RouterLink } from '@angular/router';
import { forkJoin } from 'rxjs';
import { EvenementService } from '../../service/evenement.service';
import { CategorieService } from '../../service/categorie.service';
import { LieuService } from '../../service/lieu.service';
import { TagService } from '../../service/tag.service';
import { Evenement } from '../../model/evenement';
import { Categorie } from '../../model/categorie';
import { Lieu } from '../../model/lieu';
import { Tag } from '../../model/tag';
import { estIntrouvable, messageErreur } from '../../service/http-error';
import { versChampDate, versDateApi } from '../../service/date-utils';
import { AlertMessageComponent } from '../alert-message/alert-message.component';

/** Validateur : la date doit être dans le futur (appliqué à la création d'un événement). */
export function dateFutureValidator(): ValidatorFn {
  return (control: AbstractControl): ValidationErrors | null => {
    if (!control.value) {
      return null;
    }
    return new Date(control.value) > new Date() ? null : { dateFuture: true };
  };
}

/** Validateur de groupe : dateFin doit être postérieure à dateDebut. */
export function periodeValidator(): ValidatorFn {
  return (groupe: AbstractControl): ValidationErrors | null => {
    const debut = groupe.get('dateDebut')?.value;
    const fin = groupe.get('dateFin')?.value;
    if (!debut || !fin) {
      return null;
    }
    return new Date(fin) > new Date(debut) ? null : { periode: true };
  };
}

@Component({
  selector: 'app-evenement-form',
  standalone: true,
  imports: [ReactiveFormsModule, RouterLink, AlertMessageComponent],
  templateUrl: './evenement-form.component.html'
})
export class EvenementFormComponent implements OnInit {
  evenementForm: FormGroup;
  evenementId: number | null = null;

  categories: Categorie[] = [];
  lieux: Lieu[] = [];
  tags: Tag[] = [];

  chargement = true;
  enCours = false;
  introuvable = false;
  erreur = '';

  constructor(
    private fb: FormBuilder,
    private route: ActivatedRoute,
    private router: Router,
    private evenementService: EvenementService,
    private categorieService: CategorieService,
    private lieuService: LieuService,
    private tagService: TagService
  ) {
    this.evenementForm = this.fb.group(
      {
        titre: ['', [Validators.required, Validators.maxLength(150)]],
        description: ['', Validators.maxLength(2000)],
        dateDebut: ['', [Validators.required, dateFutureValidator()]],
        dateFin: ['', Validators.required],
        categorieId: [null as number | null, Validators.required],
        lieuId: [null as number | null, Validators.required],
        tagIds: [[] as number[]]
      },
      { validators: periodeValidator() }
    );
  }

  ngOnInit(): void {
    const idParam = this.route.snapshot.paramMap.get('id');
    this.evenementId = idParam ? +idParam : null;
    if (this.evenementId) {
      // En modification, un événement déjà passé doit rester modifiable
      this.evenementForm.get('dateDebut')?.setValidators(Validators.required);
      this.evenementForm.get('dateDebut')?.updateValueAndValidity();
    }

    // Chargement des listes nécessaires aux <select>
    forkJoin({
      categories: this.categorieService.getAll(),
      lieux: this.lieuService.getAll(),
      tags: this.tagService.getAll()
    }).subscribe({
      next: ({ categories, lieux, tags }) => {
        this.categories = categories;
        this.lieux = lieux;
        this.tags = tags;
        if (this.evenementId) {
          this.chargerEvenement(this.evenementId);
        } else {
          this.chargement = false;
        }
      },
      error: (err) => {
        this.erreur = messageErreur(err, 'Le chargement des données');
        this.chargement = false;
      }
    });
  }

  private chargerEvenement(id: number): void {
    this.evenementService.getById(id).subscribe({
      next: (evt) => {
        // Le backend renvoie une réponse vide (null) quand l'id n'existe pas
        if (!evt) {
          this.introuvable = true;
          this.chargement = false;
          return;
        }
        this.evenementForm.patchValue({
          titre: evt.titre,
          description: evt.description ?? '',
          dateDebut: versChampDate(evt.dateDebut),
          dateFin: versChampDate(evt.dateFin),
          categorieId: evt.categorie?.id ?? null,
          lieuId: evt.lieu?.id ?? null,
          tagIds: (evt.tags ?? []).map((t) => t.id)
        });
        this.chargement = false;
      },
      error: (err) => {
        this.chargement = false;
        if (estIntrouvable(err)) {
          this.introuvable = true;
        } else {
          this.erreur = messageErreur(err, 'Le chargement de l\'événement');
        }
      }
    });
  }

  // ----- Gestion des cases à cocher des tags (ManyToMany) -----
  tagCoche(id: number | undefined): boolean {
    return (this.evenementForm.value.tagIds as number[]).includes(id!);
  }

  basculerTag(id: number | undefined, coche: boolean): void {
    const actuels = this.evenementForm.value.tagIds as number[];
    const nouveaux = coche ? [...actuels, id!] : actuels.filter((t) => t !== id);
    this.evenementForm.patchValue({ tagIds: nouveaux });
  }

  champInvalide(nom: string): boolean {
    const champ = this.evenementForm.get(nom);
    return !!champ && champ.invalid && (champ.touched || champ.dirty);
  }

  saveEvenement(): void {
    if (this.evenementForm.invalid) {
      this.evenementForm.markAllAsTouched();
      return;
    }
    const v = this.evenementForm.value;
    // Les relations sont envoyées sous la forme { id } (format attendu par le backend)
    const evenement: Evenement = {
      titre: v.titre.trim(),
      description: v.description,
      dateDebut: versDateApi(v.dateDebut),
      dateFin: versDateApi(v.dateFin),
      categorie: { id: v.categorieId } as Categorie,
      lieu: { id: v.lieuId } as Lieu,
      tags: (v.tagIds as number[]).map((id) => ({ id }) as Tag)
    };

    this.enCours = true;
    this.erreur = '';
    const requete = this.evenementId
      ? this.evenementService.update(this.evenementId, evenement)   // Mode modification
      : this.evenementService.add(evenement);                       // Mode création

    requete.subscribe({
      next: (resultat) => this.router.navigate(['/evenements', resultat.id]),
      error: (err) => {
        // Le formulaire garde les données saisies : l'utilisateur peut corriger et renvoyer
        this.enCours = false;
        this.erreur = messageErreur(err, 'L\'enregistrement');
      }
    });
  }
}
