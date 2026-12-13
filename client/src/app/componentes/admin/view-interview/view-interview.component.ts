import { Component, OnInit } from '@angular/core';
import { Router } from '@angular/router';
import { EntrevistaEmpresa, InterviewService } from '../../../services/interview.service';
import { UserService } from '../../../services/user.service';

@Component({
  selector: 'app-view-interview',
  standalone: false,
  templateUrl: './view-interview.component.html',
  styleUrl: './view-interview.component.css',
})
export class ViewInterviewComponent implements OnInit {
  empresas: EntrevistaEmpresa[] = [];
  empresasFiltradas: EntrevistaEmpresa[] = [];
  paginatedEmpresas: EntrevistaEmpresa[] = [];
  filtro = '';
  currentPage = 1;
  pageSize = 10;
  totalPages = 1;
  carregando = false;
  mensagem = '';
  tipoMensagem: 'sucesso' | 'erro' = 'erro';
  readonly podeResponder: boolean;

  constructor(
    private interviewService: InterviewService,
    private userService: UserService,
    private router: Router,
  ) {
    this.podeResponder = Number(this.userService.getUser()?._profile_id) === 5;
  }

  ngOnInit(): void {
    const navigationState = this.router.getCurrentNavigation()?.extras.state;
    const message = navigationState?.['successMessage'] ?? history.state?.['successMessage'];
    if (typeof message === 'string') {
      this.mensagem = message;
      this.tipoMensagem = 'sucesso';
    }
    this.carregarEntrevistas();
  }

  carregarEntrevistas(): void {
    this.carregando = true;
    this.interviewService.listarEntrevistas().subscribe({
      next: (empresas) => {
        this.empresas = Array.isArray(empresas) ? empresas : [];
        this.aplicarFiltro();
        this.carregando = false;
      },
      error: (error) => {
        console.error('Erro ao carregar empresas para entrevistas:', error);
        this.mensagem = 'Não foi possível carregar as empresas e o status das entrevistas.';
        this.tipoMensagem = 'erro';
        this.carregando = false;
      },
    });
  }

  aplicarFiltro(): void {
    const termo = this.filtro.trim().toLocaleLowerCase('pt-BR');
    this.empresasFiltradas = this.empresas.filter((empresa) => {
      const agente = this.agenteAtual(empresa)?.nome ?? '';
      const valores = [
        empresa.nome_empreendimento ?? '',
        empresa.nome_responsavel ?? '',
        empresa.ass_cadastro_cidade?.nome_municipio ?? '',
        empresa.ass_cadastro_cidade?.ass_municipio_regiao?.nome ?? '',
        agente,
      ];
      return !termo || valores.some((valor) => valor.toLocaleLowerCase('pt-BR').includes(termo));
    });

    this.totalPages = Math.max(1, Math.ceil(this.empresasFiltradas.length / this.pageSize));
    this.currentPage = Math.min(this.currentPage, this.totalPages);
    this.atualizarPagina();
  }

  atualizarPagina(): void {
    const inicio = (this.currentPage - 1) * this.pageSize;
    this.paginatedEmpresas = this.empresasFiltradas.slice(inicio, inicio + this.pageSize);
  }

  mudarPagina(page: number): void {
    if (page < 1 || page > this.totalPages) return;
    this.currentPage = page;
    this.atualizarPagina();
  }

  get paginas(): number[] {
    return Array.from({ length: this.totalPages }, (_, index) => index + 1);
  }

  agenteAtual(empresa: EntrevistaEmpresa) {
    return empresa.ass_cadastro_atribuicao?.[0]?.ass_atribuicao_agente ?? null;
  }

  entrevistaVirtualConcluida(empresa: EntrevistaEmpresa): boolean {
    return empresa.ass_cadastro_entrevista?.status_intvirtual === true;
  }

  visitaTecnicaConcluida(empresa: EntrevistaEmpresa): boolean {
    return empresa.ass_cadastro_entrevista?.status_intvtec === true;
  }

  get entrevistasVirtuaisConcluidas(): number {
    return this.empresas.filter((empresa) => this.entrevistaVirtualConcluida(empresa)).length;
  }

  get visitasTecnicasConcluidas(): number {
    return this.empresas.filter((empresa) => this.visitaTecnicaConcluida(empresa)).length;
  }
}
