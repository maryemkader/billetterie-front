import { Component, OnInit } from '@angular/core';
import { CurrencyPipe, NgClass } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { RouterLink } from '@angular/router';
import { TypeBilletService } from '../../service/type-billet.service';
import { EvenementService } from '../../service/evenement.service';
import { TypeBillet } from '../../model/type-billet';
import { Evenement } from '../../model/evenement';
import { messageErreur } from '../../service/http-error';
import { AlertMessageComponent } from '../alert-message/alert-message.component';

@Component({
  selector: 'app-type-billet-list',
  standalone: true,
  imports: [CurrencyPipe, NgClass, FormsModule, RouterLink, AlertMessageComponent],
  templateUrl: './type-billet-list.component.html'
})
export class TypeBilletListComponent implements OnInit {
  typesBillets: TypeBillet[] = [];
  evenements: Evenement[] = [];
  evenementId: number | null = null;   // filtre local par événement
  chargement = true;
  erreur = '';
  succes = '';

  constructor(private typeBilletService: TypeBilletService, private evenementService: EvenementService) {}

  ngOnInit(): void {
    this.evenementService.getAll().subscribe({
      next: (data) => (this.evenements = data),
      error: () => (this.evenements = [])
    });
    this.charger();
  }

  charger(): void {
    this.chargement = true;
    this.typeBilletService.getAll().subscribe({
      next: (data) => {
        this.typesBillets = data;
        this.chargement = false;
      },
      error: (err) => {
        this.erreur = messageErreur(err, 'Le chargement des billets');
        this.typesBillets = [];
        this.chargement = false;
      }
    });
  }

  get billetsFiltres(): TypeBillet[] {
    return this.evenementId ? this.typesBillets.filter((b) => b.evenement?.id === this.evenementId) : this.typesBillets;
  }

  supprimer(billet: TypeBillet): void {
    if (!confirm(`Supprimer le billet « ${billet.nom} » ?`)) {
      return;
    }
    this.typeBilletService.delete(billet.id!).subscribe({
      next: () => {
        this.typesBillets = this.typesBillets.filter((b) => b.id !== billet.id);
        this.succes = `Billet « ${billet.nom} » supprimé.`;
      },
      error: (err) => (this.erreur = messageErreur(err, 'La suppression'))
    });
  }
}
