import { Component, OnInit } from '@angular/core';
import { FormsModule, NgForm } from '@angular/forms';
import { LowerCasePipe } from '@angular/common';
import { TagService } from '../../service/tag.service';
import { Tag } from '../../model/tag';
import { messageErreur } from '../../service/http-error';
import { AlertMessageComponent } from '../alert-message/alert-message.component';

/**
 * Gestion des tags avec un formulaire basé sur le TEMPLATE (template-driven) :
 * [(ngModel)] (two-way binding) + validations HTML (required, minlength, maxlength, pattern).
 * Le même formulaire sert à l'ajout et à la modification.
 */
@Component({
  selector: 'app-tag-list',
  standalone: true,
  imports: [FormsModule, LowerCasePipe, AlertMessageComponent],
  templateUrl: './tag-list.component.html'
})
export class TagListComponent implements OnInit {
  tags: Tag[] = [];
  tag: Tag = { nom: '' };        // objet lié au formulaire par [(ngModel)]
  enEdition: Tag | null = null;
  chargement = true;
  enCours = false;
  erreur = '';
  succes = '';

  constructor(private tagService: TagService) {}

  ngOnInit(): void {
    this.tagService.getAll().subscribe({
      next: (data) => {
        this.tags = data;
        this.chargement = false;
      },
      error: (err) => {
        this.erreur = messageErreur(err, 'Le chargement des tags');
        this.chargement = false;
      }
    });
  }

  modifier(tag: Tag): void {
    this.enEdition = tag;
    this.tag = { ...tag };     // copie : la liste n'est modifiée qu'après succès du backend
  }

  annulerEdition(form: NgForm): void {
    this.enEdition = null;
    this.tag = { nom: '' };
    form.resetForm({ nom: '' });
  }

  saveTag(form: NgForm): void {
    if (form.invalid) {
      return;
    }
    const donnees: Tag = { nom: this.tag.nom.trim() };
    this.enCours = true;
    this.erreur = '';
    const requete = this.enEdition
      ? this.tagService.update(this.enEdition.id!, donnees)
      : this.tagService.add(donnees);
    requete.subscribe({
      next: (resultat) => {
        if (this.enEdition) {
          this.tags = this.tags.map((t) => (t.id === resultat.id ? resultat : t));
          this.succes = `Tag « ${resultat.nom} » modifié.`;
        } else {
          this.tags = [...this.tags, resultat];
          this.succes = `Tag « ${resultat.nom} » ajouté.`;
        }
        this.enCours = false;
        this.annulerEdition(form);
      },
      error: (err) => {
        this.enCours = false;
        this.erreur = messageErreur(err, 'L\'enregistrement du tag');  // ex. 409 doublon
      }
    });
  }

  supprimer(tag: Tag): void {
    if (!confirm(`Supprimer le tag « ${tag.nom} » ?`)) {
      return;
    }
    this.tagService.delete(tag.id!).subscribe({
      next: () => {
        this.tags = this.tags.filter((t) => t.id !== tag.id);
        this.succes = `Tag « ${tag.nom} » supprimé.`;
      },
      error: (err) => (this.erreur = messageErreur(err, 'La suppression'))
    });
  }
}
