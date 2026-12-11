import { StatutTemporel } from '../model/enums';

/**
 * Conversion entre le format LocalDateTime du backend ("2030-06-15T20:00:00")
 * et le format du champ HTML <input type="datetime-local"> ("2030-06-15T20:00").
 */
export function versChampDate(valeur: string | null | undefined): string {
  return valeur ? valeur.substring(0, 16) : '';
}

export function versDateApi(valeur: string): string {
  return valeur && valeur.length === 16 ? `${valeur}:00` : valeur;
}

/** Date et heure actuelles au format LocalDateTime (heure locale, sans fuseau). */
export function maintenantApi(): string {
  const d = new Date();
  const p = (n: number) => String(n).padStart(2, '0');
  return `${d.getFullYear()}-${p(d.getMonth() + 1)}-${p(d.getDate())}T${p(d.getHours())}:${p(d.getMinutes())}:${p(d.getSeconds())}`;
}

/** Statut d'un événement déduit de ses dates. */
export function statutTemporel(dateDebut: string, dateFin: string): StatutTemporel {
  const maintenant = new Date();
  if (new Date(dateDebut) > maintenant) {
    return 'A_VENIR';
  }
  return new Date(dateFin) > maintenant ? 'EN_COURS' : 'TERMINE';
}
