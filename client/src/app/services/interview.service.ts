import { HttpClient } from '@angular/common/http';
import { Injectable } from '@angular/core';
import { Observable } from 'rxjs';
import { environment } from '../../environments/environment.development';

export interface EntrevistaEmpresa {
  id: number;
  nome_responsavel: string | null;
  nome_empreendimento: string | null;
  cnpj?: string | null;
  telefone?: string | null;
  cidade?: number | null;
  rua?: string | null;
  bairro?: string | null;
  numero?: string | null;
  complemento?: string | null;
  ass_cadastro_cidade?: {
    nome_municipio: string;
    ass_municipio_regiao?: { id: number; nome: string } | null;
  } | null;
  ass_cadastro_atribuicao?: EntrevistaAtribuicao[];
  ass_cadastro_entrevista?: {
    status_intvirtual: boolean;
    status_intvtec: boolean;
  } | null;
}

export interface EntrevistaAtribuicao {
  agente_id: number;
  ass_atribuicao_agente?: {
    id: number;
    nome: string;
    ass_agente_cidade?: { nome_municipio: string } | null;
  } | null;
}

export interface EntrevistaDetalhes {
  empresa: EntrevistaEmpresa;
  atribuicao: EntrevistaAtribuicao | null;
  entrevista: EntrevistaEmpresa['ass_cadastro_entrevista'];
  entrevistaVirtual: Record<string, unknown> | null;
  entrevistaTecnica: Record<string, unknown> | null;
}

@Injectable({
  providedIn: 'root',
})
export class InterviewService {
  private readonly apiUrl = `${environment.apiUrl}entrevistas`;

  constructor(private http: HttpClient) {}

  listarEntrevistas(): Observable<EntrevistaEmpresa[]> {
    return this.http.get<EntrevistaEmpresa[]>(this.apiUrl);
  }

  obterEntrevista(cadastroId: number): Observable<EntrevistaDetalhes> {
    return this.http.get<EntrevistaDetalhes>(`${this.apiUrl}/${cadastroId}`);
  }

  salvarEntrevistaVirtual(
    cadastroId: number,
    dados: Record<string, unknown>,
  ): Observable<{ message: string }> {
    return this.http.post<{ message: string }>(
      `${this.apiUrl}/${cadastroId}/virtual`,
      dados,
    );
  }

  salvarVisitaTecnica(
    cadastroId: number,
    dados: Record<string, unknown>,
  ): Observable<{ message: string }> {
    return this.http.post<{ message: string }>(
      `${this.apiUrl}/${cadastroId}/tecnica`,
      dados,
    );
  }
}
