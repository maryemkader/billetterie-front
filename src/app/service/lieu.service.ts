import { Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable } from 'rxjs';
import { Lieu } from '../model/lieu';
import { environment } from '../../environments/environment';

@Injectable({ providedIn: 'root' })
export class LieuService {
  private apiUrl = `${environment.apiUrl}/lieux`;

  constructor(private http: HttpClient) {}

  getAll(): Observable<Lieu[]> {
    return this.http.get<Lieu[]>(this.apiUrl);
  }

  getById(id: number): Observable<Lieu> {
    return this.http.get<Lieu>(`${this.apiUrl}/${id}`);
  }

  add(item: Lieu): Observable<Lieu> {
    return this.http.post<Lieu>(this.apiUrl, item);
  }

  update(id: number, item: Lieu): Observable<Lieu> {
    return this.http.put<Lieu>(`${this.apiUrl}/${id}`, item);
  }

  delete(id: number): Observable<void> {
    return this.http.delete<void>(`${this.apiUrl}/${id}`);
  }
}
