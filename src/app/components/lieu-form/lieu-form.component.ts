import { Component, OnInit } from '@angular/core';
import { FormBuilder, FormGroup, ReactiveFormsModule, Validators } from '@angular/forms';
import { ActivatedRoute, Router, RouterLink } from '@angular/router';
import { LieuService } from '../../service/lieu.service';
import { Lieu } from '../../model/lieu';
import { estIntrouvable, messageErreur } from '../../service/http-error';
import { AlertMessageComponent } from '../alert-message/alert-message.component';

@Component({
  selector: 'app-lieu-form',
  standalone: true,
  imports: [ReactiveFormsModule, RouterLink, AlertMessageComponent],
  templateUrl: './lieu-form.component.html'
})
export class LieuFormComponent implements OnInit {
  lieuForm: FormGroup;
  lieuId: number | null = null;
  chargement = false;
  enCours = false;
  introuvable = false;
  erreur = '';

  constructor(
    private fb: FormBuilder,
    private route: ActivatedRoute,
    private router: Router,
    private lieuService: LieuService
  ) {
    this.lieuForm = this.fb.group({
      nom: ['', [Validators.required, Validators.maxLength(120)]],
      ville: ['', [Validators.required, Validators.maxLength(80)]],
      adresse: ['', [Validators.required, Validators.maxLength(200)]],
      capacite: [null as number | null, [Validators.required, Validators.min(1), Validators.pattern('^[0-9]+$')]]
    });
  }

  ngOnInit(): void {
    const idParam = this.route.snapshot.paramMap.get('id');
    this.lieuId = idParam ? +idParam : null;
    if (this.lieuId) {
      this.chargement = true;
      this.lieuService.getById(this.lieuId).subscribe({
        next: (lieu) => {
          this.chargement = false;
          // Le backend renvoie une réponse vide (null) quand l'id n'existe pas
          if (!lieu) {
            this.introuvable = true;
            return;
          }
          this.lieuForm.patchValue(lieu);
          this.chargement = false;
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
    const champ = this.lieuForm.get(nom);
    return !!champ && champ.invalid && (champ.touched || champ.dirty);
  }

  saveLieu(): void {
    if (this.lieuForm.invalid) {
      this.lieuForm.markAllAsTouched();
      return;
    }
    const lieu: Lieu = { ...this.lieuForm.value, capacite: Number(this.lieuForm.value.capacite) };
    this.enCours = true;
    this.erreur = '';
    const requete = this.lieuId ? this.lieuService.update(this.lieuId, lieu) : this.lieuService.add(lieu);
    requete.subscribe({
      next: () => this.router.navigate(['/lieux']),
      error: (err) => {
        this.enCours = false;
        this.erreur = messageErreur(err, 'L\'enregistrement');
      }
    });
  }
}
