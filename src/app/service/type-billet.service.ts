import { Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable } from 'rxjs';
import { TypeBillet } from '../model/type-billet';
import { environment } from '../../environments/environment';

@Injectable({ providedIn: 'root' })
export class TypeBilletService {
  private apiUrl = `${environment.apiUrl}/types-billets`;

  constructor(private http: HttpClient) {}

  getAll(): Observable<TypeBillet[]> {
    return this.http.get<TypeBillet[]>(this.apiUrl);
  }

  getById(id: number): Observable<TypeBillet> {
    return this.http.get<TypeBillet>(`${this.apiUrl}/${id}`);
  }

  add(item: TypeBillet): Observable<TypeBillet> {
    return this.http.post<TypeBillet>(this.apiUrl, item);
  }

  update(id: number, item: TypeBillet): Observable<TypeBillet> {
    return this.http.put<TypeBillet>(`${this.apiUrl}/${id}`, item);
  }

  delete(id: number): Observable<void> {
    return this.http.delete<void>(`${this.apiUrl}/${id}`);
  }
}
