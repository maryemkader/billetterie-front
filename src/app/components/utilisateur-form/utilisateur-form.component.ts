import { Component, OnInit } from '@angular/core';
import {
  AbstractControl, FormBuilder, FormGroup, ReactiveFormsModule, ValidationErrors, ValidatorFn, Validators
} from '@angular/forms';
import { ActivatedRoute, Router, RouterLink } from '@angular/router';
import { UtilisateurService } from '../../service/utilisateur.service';
import { Utilisateur } from '../../model/utilisateur';
import { estIntrouvable, messageErreur } from '../../service/http-error';
import { AlertMessageComponent } from '../alert-message/alert-message.component';

/** Validateur de groupe : les deux mots de passe doivent être identiques. */
export function motsDePasseIdentiques(): ValidatorFn {
  return (groupe: AbstractControl): ValidationErrors | null => {
    const mdp = groupe.get('motDePasse')?.value;
    const confirmation = groupe.get('confirmation')?.value;
    return mdp && confirmation && mdp !== confirmation ? { differents: true } : null;
  };
}

@Component({
  selector: 'app-utilisateur-form',
  standalone: true,
  imports: [ReactiveFormsModule, RouterLink, AlertMessageComponent],
  templateUrl: './utilisateur-form.component.html'
})
export class UtilisateurFormComponent implements OnInit {
  utilisateurForm: FormGroup;
  utilisateurId: number | null = null;
  afficherMotDePasse = false;
  chargement = false;
  enCours = false;
  introuvable = false;
  erreur = '';

  constructor(
    private fb: FormBuilder,
    private route: ActivatedRoute,
    private router: Router,
    private utilisateurService: UtilisateurService
  ) {
    this.utilisateurForm = this.fb.group(
      {
        nom: ['', [Validators.required, Validators.maxLength(100)]],
        prenom: ['', [Validators.required, Validators.maxLength(100)]],
        email: ['', [Validators.required, Validators.email]],
        motDePasse: ['', [Validators.required, Validators.minLength(6)]],
        confirmation: ['', Validators.required],
        telephone: ['', Validators.pattern('^\\+?[0-9 ]{8,15}$')]
      },
      { validators: motsDePasseIdentiques() }
    );
  }

  ngOnInit(): void {
    const idParam = this.route.snapshot.paramMap.get('id');
    this.utilisateurId = idParam ? +idParam : null;
    if (this.utilisateurId) {
      this.chargement = true;
      this.utilisateurService.getById(this.utilisateurId).subscribe({
        next: (u) => {
          this.chargement = false;
          // Le backend renvoie une réponse vide (null) quand l'id n'existe pas
          if (!u) {
            this.introuvable = true;
            return;
          }
          this.utilisateurForm.patchValue({
            nom: u.nom,
            prenom: u.prenom,
            email: u.email,
            motDePasse: u.motDePasse ?? '',
            confirmation: u.motDePasse ?? '',
            telephone: u.telephone ?? ''
          });
        },
        error: (err) => {
          this.chargement = false;
          this.introuvable = estIntrouvable(err);
          if (!this.introuvable) this.erreur = messageErreur(err, 'Le chargement');
        }
      });
    }
  }

  champInvalide(nom: string): boolean {
    const champ = this.utilisateurForm.get(nom);
    return !!champ && champ.invalid && (champ.touched || champ.dirty);
  }

  saveUtilisateur(): void {
    if (this.utilisateurForm.invalid) {
      this.utilisateurForm.markAllAsTouched();
      return;
    }
    const v = this.utilisateurForm.value;
    // Le PUT du backend remplace tous les champs : on envoie l'objet complet
    const utilisateur: Utilisateur = {
      nom: v.nom.trim(),
      prenom: v.prenom.trim(),
      email: v.email.trim(),
      motDePasse: v.motDePasse,
      telephone: v.telephone ? v.telephone.trim() : undefined
    };
    this.enCours = true;
    this.erreur = '';
    const requete = this.utilisateurId
      ? this.utilisateurService.update(this.utilisateurId, utilisateur)
      : this.utilisateurService.add(utilisateur);
    requete.subscribe({
      next: (u) => this.router.navigate(['/utilisateurs', u.id]),
      error: (err) => {
        this.enCours = false;
        this.erreur = messageErreur(err, 'L\'enregistrement');
      }
    });
  }
}
