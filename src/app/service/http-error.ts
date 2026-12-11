import { HttpErrorResponse } from '@angular/common/http';
import { ApiError } from '../model/api-error';

/**
 * Transforme une erreur HTTP en message lisible pour l'utilisateur.
 * Utilisé par tous les composants pour afficher un message en cas d'échec.
 */
export function messageErreur(err: unknown, action = 'L\'opération'): string {
  if (!(err instanceof HttpErrorResponse)) {
    return `${action} a échoué.`;
  }
  if (err.status === 0) {
    return 'Serveur injoignable : vérifiez que le backend Spring Boot est démarré sur http://localhost:8084.';
  }
  const api = err.error as ApiError | null;
  const detail = api?.message ? ` (${api.message})` : '';
  switch (err.status) {
    case 400:
      return `${action} a échoué : données refusées par le serveur. Vérifiez les champs, notamment les dates${detail}.`;
    case 404:
      return `${action} a échoué : ressource introuvable (404).`;
    case 409:
      return `${action} a échoué : conflit avec des données existantes${detail}.`;
    default:
      if (err.status >= 500) {
        return `${action} a échoué : erreur du serveur (${err.status}). ` +
          'La ressource est peut-être utilisée ailleurs (ex. une catégorie liée à un événement, ' +
          'une réservation déjà payée) ou une contrainte d\'unicité est violée.';
      }
      return `${action} a échoué (${err.status})${detail}.`;
  }
}

/** true si l'erreur correspond à une ressource inexistante (404). */
export function estIntrouvable(err: unknown): boolean {
  return err instanceof HttpErrorResponse && err.status === 404;
}
