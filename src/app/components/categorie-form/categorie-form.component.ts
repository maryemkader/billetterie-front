import { Component, OnInit } from '@angular/core';
import { FormBuilder, FormGroup, ReactiveFormsModule, Validators } from '@angular/forms';
import { ActivatedRoute, Router, RouterLink } from '@angular/router';
import { CategorieService } from '../../service/categorie.service';
import { Categorie } from '../../model/categorie';
import { estIntrouvable, messageErreur } from '../../service/http-error';
import { AlertMessageComponent } from '../alert-message/alert-message.component';

@Component({
  selector: 'app-categorie-form',
  standalone: true,
  imports: [ReactiveFormsModule, RouterLink, AlertMessageComponent],
  templateUrl: './categorie-form.component.html'
})
export class CategorieFormComponent implements OnInit {
  categorieForm: FormGroup;
  categorieId: number | null = null;
  chargement = false;
  enCours = false;
  introuvable = false;
  erreur = '';

  constructor(
    private fb: FormBuilder,
    private route: ActivatedRoute,
    private router: Router,
    private categorieService: CategorieService
  ) {
    this.categorieForm = this.fb.group({
      nom: ['', [Validators.required, Validators.minLength(2), Validators.maxLength(80)]],
      description: ['', Validators.maxLength(500)]
    });
  }

  ngOnInit(): void {
    const idParam = this.route.snapshot.paramMap.get('id');
    this.categorieId = idParam ? +idParam : null;
    if (this.categorieId) {
      this.chargement = true;
      this.categorieService.getById(this.categorieId).subscribe({
        next: (c) => {
          this.chargement = false;
          // Le backend renvoie une réponse vide (null) quand l'id n'existe pas
          if (!c) {
            this.introuvable = true;
            return;
          }
          this.categorieForm.patchValue(c);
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
    const champ = this.categorieForm.get(nom);
    return !!champ && champ.invalid && (champ.touched || champ.dirty);
  }

  saveCategorie(): void {
    if (this.categorieForm.invalid) {
      this.categorieForm.markAllAsTouched();
      return;
    }
    const categorie: Categorie = { ...this.categorieForm.value, nom: this.categorieForm.value.nom.trim() };
    this.enCours = true;
    this.erreur = '';
    const requete = this.categorieId
      ? this.categorieService.update(this.categorieId, categorie)
      : this.categorieService.add(categorie);
    requete.subscribe({
      next: () => this.router.navigate(['/categories']),
      error: (err) => {
        this.enCours = false;
        this.erreur = messageErreur(err, 'L\'enregistrement');
      }
    });
  }
}
