import { Component, OnInit } from '@angular/core';
import { forkJoin } from 'rxjs';
import { CadastroService } from '../../../services/cadastro.service';
import {
  AgenteAtribuicao,
  CadastroPoloService,
  EmpresaAtribuicao,
} from '../../../services/operacional.service';

@Component({
  selector: 'app-atribuicao',
  standalone: false,
  templateUrl: './atribuicao.component.html',
  styleUrl: './atribuicao.component.css',
})
export class AtribuicaoComponent implements OnInit {
  empresas: EmpresaAtribuicao[] = [];
  empresasFiltradas: EmpresaAtribuicao[] = [];
  paginatedEmpresas: EmpresaAtribuicao[] = [];
  agentes: AgenteAtribuicao[] = [];
  empresasPorAgente = new Map<number, number>();
  filtro = '';
  currentPage = 1;
  pageSize = 10;
  totalPages = 1;
  sortField = 'nome_empreendimento';
  sortDirection: 'asc' | 'desc' = 'asc';
  carregando = false;
  salvandoEmpresaId: number | null = null;
  mensagem = '';
  tipoMensagem: 'sucesso' | 'erro' = 'sucesso';

  constructor(
    private cadastroService: CadastroService,
    private operacionalService: CadastroPoloService,
  ) {}

  ngOnInit(): void {
    this.carregarDados();
  }

  carregarDados(limparMensagem = true): void {
    this.carregando = true;
    if (limparMensagem) {
      this.mensagem = '';
    }

    forkJoin({
      empresas: this.operacionalService.listarAtribuicoes(),
      agentes: this.cadastroService.listarAgentes(),
    }).subscribe({
      next: ({ empresas, agentes }) => {
        this.empresas = empresas.map((empresa) => ({
          ...empresa,
          ass_cadastro_atribuicao: empresa.ass_cadastro_atribuicao ?? [],
          agenteSelecionadoId:
            empresa.ass_cadastro_atribuicao?.find((atribuicao) => atribuicao.status)
              ?.agente_id ?? null,
        }));
        this.agentes = (Array.isArray(agentes) ? agentes : []).filter(
          (agente) =>
            Number(agente.profile_id ?? agente.ass_agente_profile?.id) === 5,
        );
        this.atualizarContagemPorAgente();
        this.aplicarFiltro();
        this.carregando = false;
      },
      error: (error) => {
        console.error('Erro ao carregar empresas e agentes:', error);
        this.mensagem = 'Não foi possível carregar empresas e agentes.';
        this.tipoMensagem = 'erro';
        this.carregando = false;
      },
    });
  }

  atualizarContagemPorAgente(): void {
    this.empresasPorAgente.clear();

    for (const empresa of this.empresas) {
      const agentesDaEmpresa = new Set(
        empresa.ass_cadastro_atribuicao.map((atribuicao) => atribuicao.agente_id),
      );

      for (const agenteId of agentesDaEmpresa) {
        this.empresasPorAgente.set(
          agenteId,
          (this.empresasPorAgente.get(agenteId) ?? 0) + 1,
        );
      }
    }
  }

  aplicarFiltro(): void {
    const termo = this.filtro.trim().toLocaleLowerCase('pt-BR');

    this.empresasFiltradas = this.empresas.filter((empresa) => {
      const nome = empresa.nome_empreendimento ?? '';
      const responsavel = empresa.nome_responsavel ?? '';
      const cidade = empresa.ass_cadastro_cidade?.nome_municipio ?? '';
      const regiao = empresa.ass_cadastro_cidade?.ass_municipio_regiao?.nome ?? '';
      const agenteAtual = this.obterAtribuicaoAtiva(empresa)
        ?.ass_atribuicao_agente.nome ?? '';
      const cidadeAgenteAtual = this.obterAtribuicaoAtiva(empresa)
        ?.ass_atribuicao_agente.ass_agente_cidade?.nome_municipio ?? '';

      return (
        !termo ||
        nome.toLocaleLowerCase('pt-BR').includes(termo) ||
        responsavel.toLocaleLowerCase('pt-BR').includes(termo) ||
        cidade.toLocaleLowerCase('pt-BR').includes(termo) ||
        regiao.toLocaleLowerCase('pt-BR').includes(termo) ||
        agenteAtual.toLocaleLowerCase('pt-BR').includes(termo) ||
        cidadeAgenteAtual.toLocaleLowerCase('pt-BR').includes(termo)
      );
    });

    this.ordenarEmpresas();
    this.totalPages = Math.max(
      1,
      Math.ceil(this.empresasFiltradas.length / this.pageSize),
    );
    if (this.currentPage > this.totalPages) {
      this.currentPage = this.totalPages;
    }

    this.atualizarPagina();
  }

  ordenarEmpresas(): void {
    this.empresasFiltradas.sort((a, b) => {
      const valorA = this.getValorCampoOrdenacao(a, this.sortField);
      const valorB = this.getValorCampoOrdenacao(b, this.sortField);
      const comparacao = valorA.localeCompare(valorB, 'pt-BR', {
        numeric: true,
        sensitivity: 'base',
      });

      return this.sortDirection === 'asc' ? comparacao : -comparacao;
    });
  }

  getValorCampoOrdenacao(empresa: EmpresaAtribuicao, campo: string): string {
    switch (campo) {
      case 'nome_empreendimento':
        return empresa.nome_empreendimento ?? '';
      case 'nome_responsavel':
        return empresa.nome_responsavel ?? '';
      case 'municipio':
        return empresa.ass_cadastro_cidade?.nome_municipio ?? '';
      case 'agente':
        return this.obterAtribuicaoAtiva(empresa)?.ass_atribuicao_agente.nome ?? '';
      case 'historico':
        return String(this.obterAgentesHistoricos(empresa).length);
      default:
        return '';
    }
  }

  atualizarPagina(): void {
    const inicio = (this.currentPage - 1) * this.pageSize;
    this.paginatedEmpresas = this.empresasFiltradas.slice(
      inicio,
      inicio + this.pageSize,
    );
  }

  ordenarPor(campo: string): void {
    if (this.sortField === campo) {
      this.sortDirection = this.sortDirection === 'asc' ? 'desc' : 'asc';
    } else {
      this.sortField = campo;
      this.sortDirection = 'asc';
    }

    this.ordenarEmpresas();
    this.atualizarPagina();
  }

  getOrdenacaoIcone(campo: string): string {
    if (this.sortField !== campo) {
      return 'fa-arrows-up-down';
    }

    return this.sortDirection === 'asc'
      ? 'fa-arrow-up-short-wide'
      : 'fa-arrow-down-short-wide';
  }

  obterAtribuicaoAtiva(empresa: EmpresaAtribuicao) {
    return empresa.ass_cadastro_atribuicao.find((atribuicao) => atribuicao.status);
  }

  obterAgentesDaRegiao(empresa: EmpresaAtribuicao): AgenteAtribuicao[] {
    const regiaoId = empresa.ass_cadastro_cidade?.ass_municipio_regiao?.id;

    if (regiaoId == null) {
      return [];
    }

    return this.agentes.filter(
      (agente) =>
        Number(agente.ass_agente_cidade?.ass_municipio_regiao?.id) ===
        Number(regiaoId),
    );
  }

  obterAgentesHistoricos(empresa: EmpresaAtribuicao): number[] {
    return [
      ...new Set(
        empresa.ass_cadastro_atribuicao.map((atribuicao) => atribuicao.agente_id),
      ),
    ];
  }

  contarEmpresasDoAgente(agenteId: number): number {
    return this.empresasPorAgente.get(agenteId) ?? 0;
  }

  get empresasAcompanhadas(): number {
    return this.empresas.filter((empresa) => this.obterAtribuicaoAtiva(empresa)).length;
  }

  get totalAgentesEnvolvidos(): number {
    return new Set(
      this.empresas.flatMap((empresa) => this.obterAgentesHistoricos(empresa)),
    ).size;
  }

  get paginas(): number[] {
    return Array.from({ length: this.totalPages }, (_, index) => index + 1);
  }

  mudarPagina(page: number): void {
    if (page < 1 || page > this.totalPages) {
      return;
    }

    this.currentPage = page;
    this.atualizarPagina();
  }

  salvarAtribuicao(empresa: EmpresaAtribuicao): void {
    const agenteId = Number(empresa.agenteSelecionadoId);
    const atribuicaoAtual = this.obterAtribuicaoAtiva(empresa);

    if (
      !Number.isSafeInteger(agenteId) ||
      agenteId <= 0 ||
      agenteId === atribuicaoAtual?.agente_id ||
      this.salvandoEmpresaId !== null
    ) {
      return;
    }

    this.salvandoEmpresaId = empresa.id;
    this.mensagem = '';
    this.operacionalService.atribuirAgente(empresa.id, agenteId).subscribe({
      next: (resposta) => {
        this.mensagem = resposta.message || 'Atribuição atualizada com sucesso.';
        this.tipoMensagem = 'sucesso';
        this.salvandoEmpresaId = null;
        this.carregarDados(false);
      },
      error: (error) => {
        console.error('Erro ao atribuir agente:', error);
        this.mensagem =
          error.error?.message || 'Não foi possível atualizar a atribuição.';
        this.tipoMensagem = 'erro';
        this.salvandoEmpresaId = null;
      },
    });
  }
}
