import { HttpClient } from '@angular/common/http';
import { Injectable } from '@angular/core';
import { Observable } from 'rxjs';
import { environment } from '../../environments/environment.development';
import { Polo, PoloComAssociacoes } from '../model/polo.model';

@Injectable({
  providedIn: 'root',
})
export class CadastroPoloService {
  constructor(private http: HttpClient) {}

  salvarAdmin(data: Polo): Observable<{ message: string }> {
    return this.http.post<{ message: string }>(
      environment.apiUrl + 'cadastrapolo',
      data,
    );
  }

  listarPolos(): Observable<PoloComAssociacoes[]> {
    return this.http.get<PoloComAssociacoes[]>(environment.apiUrl + 'polos');
  }

  atualizarPolo(id: number, data: Polo): Observable<{ message: string }> {
    return this.http.put<{ message: string }>(
      `${environment.apiUrl}polos/${id}`,
      data,
    );
  }

  atualizarPoloAgente(
    agenteId: number,
    poloId: number | null,
  ): Observable<{ message: string }> {
    return this.http.put<{ message: string }>(
      `${environment.apiUrl}agentebyid/${agenteId}/polo`,
      { polo_id: poloId },
    );
  }
}
