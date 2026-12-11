import { Pipe, PipeTransform } from '@angular/core';

/**
 * Pipe personnalisé : coupe un texte trop long et ajoute "…".
 * Utilisation : {{ evenement.description | tronquer:80 }}
 */
@Pipe({ name: 'tronquer', standalone: true })
export class TronquerPipe implements PipeTransform {
  transform(texte: string | null | undefined, longueur = 60): string {
    if (!texte) {
      return '';
    }
    return texte.length > longueur ? texte.substring(0, longueur).trim() + '…' : texte;
  }
}
