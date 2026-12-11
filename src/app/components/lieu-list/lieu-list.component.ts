import { Component, OnInit } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { DecimalPipe } from '@angular/common';
import { RouterLink } from '@angular/router';
import { LieuService } from '../../service/lieu.service';
import { Lieu } from '../../model/lieu';
import { messageErreur } from '../../service/http-error';
import { AlertMessageComponent } from '../alert-message/alert-message.component';

@Component({
  selector: 'app-lieu-list',
  standalone: true,
  imports: [FormsModule, DecimalPipe, RouterLink, AlertMessageComponent],
  templateUrl: './lieu-list.component.html'
})
export class LieuListComponent implements OnInit {
  lieux: Lieu[] = [];
  ville = '';            // two-way binding [(ngModel)] : filtre local par ville
  chargement = true;
  erreur = '';
  succes = '';

  constructor(private lieuService: LieuService) {}

  ngOnInit(): void {
    this.charger();
  }

  charger(): void {
    this.chargement = true;
    this.lieuService.getAll().subscribe({
      next: (data) => {
        this.lieux = data;
        this.chargement = false;
      },
      error: (err) => {
        this.erreur = messageErreur(err, 'Le chargement des lieux');
        this.chargement = false;
      }
    });
  }

  get lieuxFiltres(): Lieu[] {
    const v = this.ville.trim().toLowerCase();
    return v ? this.lieux.filter((l) => (l.ville ?? '').toLowerCase().includes(v)) : this.lieux;
  }

  supprimer(lieu: Lieu): void {
    if (!confirm(`Supprimer le lieu « ${lieu.nom} » ?`)) {
      return;
    }
    this.lieuService.delete(lieu.id!).subscribe({
      next: () => {
        this.lieux = this.lieux.filter((l) => l.id !== lieu.id);
        this.succes = `Lieu « ${lieu.nom} » supprimé.`;
      },
      error: (err) => (this.erreur = messageErreur(err, 'La suppression'))
    });
  }
}
