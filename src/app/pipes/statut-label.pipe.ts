import { Pipe, PipeTransform } from '@angular/core';

/**
 * Pipe personnalisé : transforme une valeur d'énumération du backend
 * en libellé lisible.  Ex. : 'A_VENIR' -> 'À venir', 'CARTE' -> 'Carte bancaire'
 * Utilisation : {{ paiement.modePaiement | statutLabel }}
 */
@Pipe({ name: 'statutLabel', standalone: true })
export class StatutLabelPipe implements PipeTransform {
  private static readonly LIBELLES: { [cle: string]: string } = {
    A_VENIR: 'À venir',
    EN_COURS: 'En cours',
    TERMINE: 'Terminé',
    PAYE: 'Payé',
    PAYEE: 'Payée',
    NON_PAYEE: 'Non payée',
    EN_ATTENTE: 'En attente',
    ECHOUE: 'Échoué',
    REMBOURSE: 'Remboursé',
    CARTE: 'Carte bancaire',
    ESPECES: 'Espèces',
    VIREMENT: 'Virement'
  };

  transform(valeur: string | null | undefined): string {
    if (!valeur) {
      return '—';
    }
    return StatutLabelPipe.LIBELLES[valeur] ?? valeur;
  }
}
