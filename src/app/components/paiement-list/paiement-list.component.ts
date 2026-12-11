import { Component, OnInit } from '@angular/core';
import { CurrencyPipe, DatePipe } from '@angular/common';
import { RouterLink } from '@angular/router';
import { PaiementService } from '../../service/paiement.service';
import { Paiement } from '../../model/paiement';
import { messageErreur } from '../../service/http-error';
import { StatutLabelPipe } from '../../pipes/statut-label.pipe';
import { AlertMessageComponent } from '../alert-message/alert-message.component';
import { StatutBadgeComponent } from '../statut-badge/statut-badge.component';

@Component({
  selector: 'app-paiement-list',
  standalone: true,
  imports: [CurrencyPipe, DatePipe, RouterLink, StatutLabelPipe, AlertMessageComponent, StatutBadgeComponent],
  templateUrl: './paiement-list.component.html'
})
export class PaiementListComponent implements OnInit {
  paiements: Paiement[] = [];
  chargement = true;
  erreur = '';
  succes = '';

  constructor(private paiementService: PaiementService) {}

  ngOnInit(): void {
    this.paiementService.getAll().subscribe({
      next: (data) => {
        this.paiements = data;
        this.chargement = false;
      },
      error: (err) => {
        this.erreur = messageErreur(err, 'Le chargement des paiements');
        this.chargement = false;
      }
    });
  }

  get totalEncaisse(): number {
    return this.paiements.filter((p) => p.statut === 'PAYE').reduce((s, p) => s + Number(p.montant ?? 0), 0);
  }

  supprimer(paiement: Paiement): void {
    if (!confirm(`Supprimer le paiement n°${paiement.id} ?\nLa réservation redeviendra « non payée ».`)) {
      return;
    }
    this.paiementService.delete(paiement.id!).subscribe({
      next: () => {
        this.paiements = this.paiements.filter((p) => p.id !== paiement.id);
        this.succes = `Paiement n°${paiement.id} supprimé.`;
      },
      error: (err) => (this.erreur = messageErreur(err, 'La suppression'))
    });
  }
}
