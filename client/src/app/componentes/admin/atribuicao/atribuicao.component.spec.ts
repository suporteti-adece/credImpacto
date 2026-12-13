import { ComponentFixture, TestBed } from '@angular/core/testing';
import { FormsModule } from '@angular/forms';
import { of } from 'rxjs';
import { CadastroService } from '../../../services/cadastro.service';
import {
  AgenteAtribuicao,
  CadastroPoloService,
  EmpresaAtribuicao,
} from '../../../services/operacional.service';
import { AtribuicaoComponent } from './atribuicao.component';

describe('AtribuicaoComponent', () => {
  let component: AtribuicaoComponent;
  let fixture: ComponentFixture<AtribuicaoComponent>;
  let cadastroService: jasmine.SpyObj<CadastroService>;
  let operacionalService: jasmine.SpyObj<CadastroPoloService>;

  beforeEach(async () => {
    cadastroService = jasmine.createSpyObj<CadastroService>(
      'CadastroService',
      ['listarAgentes'],
    );
    operacionalService = jasmine.createSpyObj<CadastroPoloService>(
      'CadastroPoloService',
      ['listarAtribuicoes', 'atribuirAgente'],
    );
    cadastroService.listarAgentes.and.returnValue(of([]));
    operacionalService.listarAtribuicoes.and.returnValue(of([]));

    await TestBed.configureTestingModule({
      declarations: [AtribuicaoComponent],
      imports: [FormsModule],
      providers: [
        { provide: CadastroService, useValue: cadastroService },
        { provide: CadastroPoloService, useValue: operacionalService },
      ],
    })
      .compileComponents();

    fixture = TestBed.createComponent(AtribuicaoComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });

  it('only lists agents with profile id 5', () => {
    cadastroService.listarAgentes.and.returnValue(
      of([
        {
          id: 5,
          nome: 'Agente de acompanhamento',
          profile_id: 5,
          ass_agente_profile: { id: 5, perfil: 'Agente' },
        },
        {
          id: 1,
          nome: 'Administrador',
          profile_id: 1,
          ass_agente_profile: { id: 1, perfil: 'Administrador' },
        },
      ]),
    );

    component.carregarDados();

    expect(component.agentes.map((agente) => agente.id)).toEqual([5]);
  });

  it('only returns agents from the company region', () => {
    component.agentes = [
      {
        id: 5,
        nome: 'Agente da região',
        ass_agente_cidade: {
          id: 1,
          nome_municipio: 'Iguatu',
          ass_municipio_regiao: { id: 3, nome: 'Centro-Sul' },
        },
      },
      {
        id: 8,
        nome: 'Agente de outra região',
        ass_agente_cidade: {
          id: 2,
          nome_municipio: 'Sobral',
          ass_municipio_regiao: { id: 1, nome: 'Norte' },
        },
      },
    ] satisfies AgenteAtribuicao[];

    const empresa: EmpresaAtribuicao = {
      id: 9,
      tipo_proponente: null,
      nome_responsavel: null,
      nome_empreendimento: 'Empresa do Centro-Sul',
      iniciativa_impacto: null,
      ass_cadastro_cidade: {
        id: 1,
        nome_municipio: 'Iguatu',
        ass_municipio_regiao: { id: 3, nome: 'Centro-Sul' },
      },
      ass_cadastro_atribuicao: [],
      agenteSelecionadoId: null,
    };

    expect(component.obterAgentesDaRegiao(empresa).map((agente) => agente.id))
      .toEqual([5]);
  });

  it('counts unique companies followed by each agent from assignment history', () => {
    const empresas: EmpresaAtribuicao[] = [
      {
        id: 1,
        tipo_proponente: null,
        nome_responsavel: null,
        nome_empreendimento: 'Empresa A',
        iniciativa_impacto: null,
        ass_cadastro_atribuicao: [
          {
            id: 1,
            agente_id: 7,
            status: false,
            createdAt: '',
            ass_atribuicao_agente: { id: 7, nome: 'Agente 7' },
          },
          {
            id: 2,
            agente_id: 8,
            status: true,
            createdAt: '',
            ass_atribuicao_agente: { id: 8, nome: 'Agente 8' },
          },
        ],
        agenteSelecionadoId: 8,
      },
      {
        id: 2,
        tipo_proponente: null,
        nome_responsavel: null,
        nome_empreendimento: 'Empresa B',
        iniciativa_impacto: null,
        ass_cadastro_atribuicao: [
          {
            id: 3,
            agente_id: 7,
            status: true,
            createdAt: '',
            ass_atribuicao_agente: { id: 7, nome: 'Agente 7' },
          },
        ],
        agenteSelecionadoId: 7,
      },
    ];

    component.empresas = empresas;
    component.atualizarContagemPorAgente();

    expect(component.contarEmpresasDoAgente(7)).toBe(2);
    expect(component.contarEmpresasDoAgente(8)).toBe(1);
    expect(component.totalAgentesEnvolvidos).toBe(2);
  });
});
