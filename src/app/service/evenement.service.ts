import { Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable } from 'rxjs';
import { Evenement } from '../model/evenement';
import { environment } from '../../environments/environment';

@Injectable({ providedIn: 'root' })
export class EvenementService {
  private apiUrl = `${environment.apiUrl}/evenements`;

  constructor(private http: HttpClient) {}

  getAll(): Observable<Evenement[]> {
    return this.http.get<Evenement[]>(this.apiUrl);
  }

  getById(id: number): Observable<Evenement> {
    return this.http.get<Evenement>(`${this.apiUrl}/${id}`);
  }

  add(item: Evenement): Observable<Evenement> {
    return this.http.post<Evenement>(this.apiUrl, item);
  }

  update(id: number, item: Evenement): Observable<Evenement> {
    return this.http.put<Evenement>(`${this.apiUrl}/${id}`, item);
  }

  delete(id: number): Observable<void> {
    return this.http.delete<void>(`${this.apiUrl}/${id}`);
  }

  // ---------- Requêtes personnalisées du backend ----------

  /** GET /api/evenements/rechercher?titre=jazz */
  rechercherParTitre(titre: string): Observable<Evenement[]> {
    return this.http.get<Evenement[]>(`${this.apiUrl}/rechercher`, { params: { titre } });
  }

  /** GET /api/evenements/categorie/{categorieId} */
  getByCategorie(categorieId: number): Observable<Evenement[]> {
    return this.http.get<Evenement[]>(`${this.apiUrl}/categorie/${categorieId}`);
  }

  /** GET /api/evenements/a-venir */
  getAVenir(): Observable<Evenement[]> {
    return this.http.get<Evenement[]>(`${this.apiUrl}/a-venir`);
  }
}
