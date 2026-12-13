import { HttpClient } from '@angular/common/http';
import { Injectable } from '@angular/core';
import { Observable } from 'rxjs';
import { environment } from '../../environments/environment.development';
import { Polo, PoloComAssociacoes } from '../model/polo.model';

export interface AgenteAtribuicao {
  id: number;
  nome: string;
  profile_id?: number;
  ass_agente_profile?: {
    id: number;
    perfil: string;
  };
  ass_agente_cidade?: {
    id: number;
    nome_municipio: string;
    ass_municipio_regiao?: {
      id: number;
      nome: string;
    } | null;
  } | null;
}

export interface HistoricoAtribuicao {
  id: number;
  agente_id: number;
  status: boolean;
  createdAt: string;
  ass_atribuicao_agente: AgenteAtribuicao;
}

export interface EmpresaAtribuicao {
  id: number;
  tipo_proponente: string | null;
  nome_responsavel: string | null;
  nome_empreendimento: string | null;
  iniciativa_impacto: string | null;
  ass_cadastro_cidade?: {
    id: number;
    nome_municipio: string;
    ass_municipio_regiao?: { id: number; nome: string } | null;
  } | null;
  ass_cadastro_atribuicao: HistoricoAtribuicao[];
  agenteSelecionadoId: number | null;
}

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

  listarAtribuicoes(): Observable<EmpresaAtribuicao[]> {
    return this.http.get<EmpresaAtribuicao[]>(environment.apiUrl + 'atribuicoes');
  }

  atribuirAgente(cadastroId: number, agenteId: number): Observable<{ message: string }> {
    return this.http.put<{ message: string }>(
      `${environment.apiUrl}atribuicoes/${cadastroId}`,
      { agente_id: agenteId },
    );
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
