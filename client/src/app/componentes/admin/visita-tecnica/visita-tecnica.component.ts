import { AbstractControl, FormArray, FormBuilder, FormControl, FormGroup, Validators } from '@angular/forms';
import { Component, OnInit } from '@angular/core';
import { ActivatedRoute, Router } from '@angular/router';
import { EntrevistaDetalhes, InterviewService } from '../../../services/interview.service';
import { UserService } from '../../../services/user.service';

interface VisitField {
  name: string;
  label: string;
  type: 'text' | 'textarea' | 'number' | 'date' | 'time' | 'select' | 'json';
  options?: Array<{ value: number | string | boolean; label: string }>;
  hint?: string;
  readonly?: boolean;
}

interface VisitSection {
  title: string;
  description?: string;
  fields: VisitField[];
}

const riskOptions = [
  { value: '', label: 'Selecione' },
  { value: 3, label: 'Excelente (3)' },
  { value: 2, label: 'Boa (2)' },
  { value: 1, label: 'Regular (1)' },
];

@Component({
  selector: 'app-visita-tecnica',
  standalone: false,
  templateUrl: './visita-tecnica.component.html',
  styleUrl: './visita-tecnica.component.css',
})
export class VisitaTecnicaComponent implements OnInit {
  readonly riskFields = [
    'risco_serasa_empresa',
    'risco_spc_socios',
    'risco_transparencia',
    'risco_organizacao',
    'risco_potencial_empreendedor',
    'risco_estrutura_patrimonial',
    'risco_dividas',
    'risco_outras_rendas',
    'risco_contratos_parcerias',
    'risco_ambiente_externo',
    'risco_ambiente_interno',
    'risco_impressao_agente',
  ];

  readonly sections: VisitSection[] = [
    {
      title: '1. Identificação da visita',
      fields: [
        { name: 'data_visita', label: 'Data da visita', type: 'date' },
        { name: 'horario_visita', label: 'Horário', type: 'time' },
        { name: 'responsavel_entrevistado', label: 'Responsável entrevistado', type: 'text' },
        { name: 'funcao_entrevistado', label: 'Função do entrevistado', type: 'text' },
        { name: 'local_visitado', label: 'Endereço ou local visitado', type: 'text' },
      ],
    },
    {
      title: '2. Lacunas a observar',
      description: 'Este campo é preenchido inicialmente com as lacunas anotadas na entrevista virtual e pode ser complementado.',
      fields: [
        { name: 'lacunas_observadas', label: 'Pontos da entrevista virtual a observar, esclarecer ou complementar', type: 'textarea' },
      ],
    },
    {
      title: '3. Funcionamento do negócio observado',
      fields: [
        { name: 'operacao_observada', label: 'Produtos, serviços, materiais, insumos ou etapas observados', type: 'textarea' },
        { name: 'estrutura_observada', label: 'Estrutura, equipamentos ou recursos relacionados à atividade', type: 'textarea' },
        { name: 'gargalos_observados', label: 'Gargalos e limites verificados na visita', type: 'textarea' },
      ],
    },
    {
      title: '4. Relação entre impacto e atividade',
      fields: [
        { name: 'relacao_impacto', label: 'Elementos observados que demonstram a relação entre impacto e atividade', type: 'textarea' },
        { name: 'impacto_produto', label: 'No que o negócio produz ou oferece', type: 'select', options: yesNoOptions() },
        { name: 'impacto_publico', label: 'Para quem produz ou oferece', type: 'select', options: yesNoOptions() },
        { name: 'impacto_operacao', label: 'Em como produz ou opera', type: 'select', options: yesNoOptions() },
        { name: 'impacto_cadeia_valor', label: 'Na cadeia de valor', type: 'select', options: yesNoOptions() },
        { name: 'impacto_nao_identificado', label: 'Não foi identificado onde o impacto é gerado', type: 'select', options: yesNoOptions() },
      ],
    },
    {
      title: '5. Necessidade e aplicação do crédito',
      fields: [
        { name: 'necessidade_credito', label: 'Necessidade de crédito (R$)', type: 'number' },
        { name: 'valor_parcela_declarada', label: 'Quanto o empreendedor acredita que pode pagar por mês (R$)', type: 'number' },
        { name: 'aplicacao_credito', label: 'Em que os recursos serão aplicados?', type: 'textarea' },
        { name: 'finalidade_credito', label: 'Finalidade / categoria da aplicação', type: 'textarea' },
        { name: 'mudanca_esperada', label: 'Qual mudança é esperada com a aplicação do crédito?', type: 'textarea' },
      ],
    },
    {
      title: '6. Fluxo de caixa mensal do empreendimento',
      fields: [
        { name: 'receitas_operacionais', label: 'Receitas operacionais — vendas (A)', type: 'number' },
        { name: 'custo_mercadorias', label: 'Custos das mercadorias vendidas', type: 'number' },
        { name: 'custo_insumos', label: 'Custos de insumos', type: 'number' },
        { name: 'custo_outros_insumos', label: 'Custos de outros insumos', type: 'number' },
        { name: 'total_custo_vendas', label: 'Total de custos das vendas (B)', type: 'number', readonly: true },
        { name: 'lucro_bruto', label: 'Lucro bruto (A − B)', type: 'number', readonly: true },
        { name: 'despesa_pessoal', label: 'Pagamento de pessoal', type: 'number' },
        { name: 'despesa_transporte', label: 'Transporte, fretes e cargas', type: 'number' },
        { name: 'despesa_agua_luz', label: 'Água e luz', type: 'number' },
        { name: 'despesa_celular', label: 'Celular', type: 'number' },
        { name: 'despesa_impostos', label: 'Taxas e impostos', type: 'number' },
        { name: 'despesa_aluguel', label: 'Aluguel', type: 'number' },
        { name: 'despesa_emprestimos', label: 'Dívidas e empréstimos', type: 'number' },
        { name: 'despesa_outros', label: 'Outras despesas operacionais', type: 'number' },
        { name: 'total_despesas_operacionais', label: 'Total de despesas operacionais (C)', type: 'number', readonly: true },
        { name: 'parcelas_dividas', label: 'Parcelas de dívidas (D)', type: 'number' },
        { name: 'lucro_liquido', label: 'Lucro líquido do negócio (E)', type: 'number', readonly: true },
        { name: 'pro_labore', label: 'Pró-labore (F)', type: 'number' },
        { name: 'disponibilidade_liquida', label: 'Disponibilidade líquida (G)', type: 'number', readonly: true },
        { name: 'percentual_comprometimento', label: 'Comprometimento definido pela análise de risco (%)', type: 'number', readonly: true },
        { name: 'capacidade_pagamento_mensal', label: 'Capacidade de pagamento mensal (H)', type: 'number', readonly: true },
      ],
    },
    {
      title: '7. Balanço e estrutura patrimonial',
      fields: [
        { name: 'caixa_bancos', label: 'Caixa e bancos', type: 'number' },
        { name: 'contas_receber', label: 'Contas a receber', type: 'number' },
        { name: 'estoques', label: 'Estoques', type: 'number' },
        { name: 'maquinas_equipamentos', label: 'Máquinas e equipamentos', type: 'number' },
        { name: 'moveis_utensilios', label: 'Móveis e utensílios', type: 'number' },
        { name: 'imoveis', label: 'Imóveis', type: 'number' },
        { name: 'veiculos', label: 'Veículos', type: 'number' },
        { name: 'outros_ativos', label: 'Outros ativos', type: 'number' },
        { name: 'total_ativo', label: 'Total do ativo', type: 'number', readonly: true },
        { name: 'fornecedores', label: 'Fornecedores', type: 'number' },
        { name: 'emprestimos_curto_prazo', label: 'Empréstimos de curto prazo', type: 'number' },
        { name: 'obrigacoes_trabalhistas', label: 'Obrigações trabalhistas', type: 'number' },
        { name: 'dividas_longo_prazo', label: 'Dívidas de longo prazo', type: 'number' },
        { name: 'passivo_exigivel', label: 'Passivo exigível', type: 'number', readonly: true },
        { name: 'patrimonio_liquido', label: 'Patrimônio líquido', type: 'number', readonly: true },
        { name: 'capital_social', label: 'Capital social', type: 'number' },
        { name: 'lucros_acumulados', label: 'Lucros acumulados', type: 'number' },
        { name: 'total_passivo', label: 'Total do passivo', type: 'number', readonly: true },
      ],
    },
    {
      title: '8. Análise qualitativa de risco',
      description: 'Selecione uma pontuação de 1 a 3 para cada fator. A impressão do agente também permite negar diretamente.',
      fields: [
        { name: 'risco_serasa_empresa', label: 'Referências SPC / SERASA da empresa', type: 'select', options: riskOptions },
        { name: 'risco_spc_socios', label: 'Referências cadastrais SPC dos sócios', type: 'select', options: riskOptions },
        { name: 'risco_transparencia', label: 'Transparência na informação', type: 'select', options: riskOptions },
        { name: 'risco_organizacao', label: 'Organização / controles gerenciais', type: 'select', options: riskOptions },
        { name: 'risco_potencial_empreendedor', label: 'Potencial empreendedor', type: 'select', options: riskOptions },
        { name: 'risco_estrutura_patrimonial', label: 'Estrutura patrimonial', type: 'select', options: riskOptions },
        { name: 'risco_dividas', label: 'Dívidas e capacidade de ajuste', type: 'select', options: riskOptions },
        { name: 'risco_outras_rendas', label: 'Outras rendas / negócios', type: 'select', options: riskOptions },
        { name: 'risco_contratos_parcerias', label: 'Contratos comerciais e parcerias', type: 'select', options: riskOptions },
        { name: 'risco_ambiente_externo', label: 'Características do ambiente externo', type: 'select', options: riskOptions },
        { name: 'risco_ambiente_interno', label: 'Características do ambiente interno', type: 'select', options: riskOptions },
        {
          name: 'risco_impressao_agente',
          label: 'Impressão do agente',
          type: 'select',
          options: [...riskOptions.slice(0, 1), ...riskOptions.slice(1), { value: 0, label: 'Negar (0)' }],
        },
        { name: 'pontuacao_total', label: 'Pontuação total', type: 'number', readonly: true },
        { name: 'pontuacao_media', label: 'Pontuação média', type: 'number', readonly: true },
        { name: 'faixa_risco', label: 'Faixa de risco', type: 'number', readonly: true },
        { name: 'percentual_comprometimento', label: 'Percentual de comprometimento', type: 'number', readonly: true },
        { name: 'parcela_maxima', label: 'Parcela máxima calculada (R$)', type: 'number', readonly: true },
      ],
    },
    {
      title: '9. Parecer e encaminhamento ao comitê',
      fields: [
        { name: 'parecer_negocio', label: 'Síntese do negócio, atividade, origem, motivação e necessidade de crédito', type: 'textarea' },
        { name: 'parecer_impacto', label: 'Síntese do impacto, problema, solução e transformação', type: 'textarea' },
        { name: 'intencionalidade_impacto', label: 'Intencionalidade do impacto', type: 'select', options: impactOptions },
        { name: 'conexao_impacto', label: 'Conexão entre impacto e atividade principal', type: 'select', options: impactOptions },
        { name: 'clareza_impacto', label: 'Clareza de onde o impacto aparece', type: 'select', options: impactOptions },
        { name: 'mensuracao_impacto', label: 'Mensuração do impacto', type: 'select', options: impactOptions },
        { name: 'proposta_solicitada', label: 'Proposta solicitada (JSON)', type: 'json', hint: 'Informe um objeto ou lista JSON com valor, parcela, prazo e finalidade.' },
        { name: 'proposta_ajustada', label: 'Proposta ajustada (JSON)', type: 'json' },
        { name: 'proposta_agente', label: 'Proposta do agente (JSON)', type: 'json' },
        { name: 'proposta_comite', label: 'Proposta do comitê (JSON)', type: 'json' },
        { name: 'parecer_agente', label: 'Parecer final do agente', type: 'textarea' },
        { name: 'parecer_comite', label: 'Parecer do comitê de crédito', type: 'textarea' },
        { name: 'justificativa_negativa', label: 'Justificativa em caso de negativa', type: 'textarea' },
        { name: 'assinaturas', label: 'Assinaturas / responsáveis (JSON)', type: 'json' },
        { name: 'status_parecer', label: 'Status do parecer (codificação do programa)', type: 'number' },
      ],
    },
  ];

  readonly form = new FormGroup<Record<string, AbstractControl>>({});
  readonly planoAplicacao = new FormArray<FormGroup>([]);
  readonly evidencias = new FormArray<FormGroup>([]);
  readonly evidenciasPadrao = [
    'Registros de vendas ou pedidos',
    'Registros de compras ou fornecedores',
    'Cadastros, listas ou controles de público atendido',
    'Notas, recibos ou documentos informais',
    'Fotos ou registros de atividades e produção',
    'Relatórios ou planilhas de acompanhamento',
    'Outros',
  ];
  cadastroId = 0;
  detalhes: EntrevistaDetalhes | null = null;
  carregando = false;
  salvando = false;
  mensagem = '';
  mensagemErro = false;
  podeEditar = false;

  constructor(
    private fb: FormBuilder,
    private interviewService: InterviewService,
    private userService: UserService,
    private route: ActivatedRoute,
    private router: Router,
  ) {
    for (const field of this.sections.flatMap((section) => section.fields)) {
      const required = field.name === 'data_visita' || field.name === 'responsavel_entrevistado';
      const initialValue = field.type === 'json' ? '[]' : '';
      this.form.addControl(
        field.name,
        new FormControl(initialValue, required ? [Validators.required] : []),
      );
    }

    this.form.addControl('plano_aplicacao', this.planoAplicacao);
    this.form.valueChanges.subscribe(() => this.calcularTotais());
  }

  ngOnInit(): void {
    this.cadastroId = Number(this.route.snapshot.paramMap.get('cadastroId'));
    if (!Number.isSafeInteger(this.cadastroId) || this.cadastroId <= 0) {
      this.mensagem = 'Empresa inválida. Acesse este formulário pela lista de entrevistas.';
      this.mensagemErro = true;
      return;
    }

    this.carregando = true;
    this.interviewService.obterEntrevista(this.cadastroId).subscribe({
      next: (detalhes) => {
        this.detalhes = detalhes;
        const usuario = this.userService.getUser();
        this.podeEditar =
          Number(usuario?._profile_id) === 5 &&
          Number(usuario?._id) === Number(detalhes.atribuicao?.agente_id);
        const visita = detalhes.entrevistaTecnica ?? {};
        const values: Record<string, unknown> = {
          data_visita: this.dataAtual(),
          responsavel_entrevistado: detalhes.empresa.nome_responsavel ?? '',
          lacunas_observadas: detalhes.entrevistaVirtual?.['lacunas_visita'] ?? '',
          ...visita,
        };
        for (const field of this.sections.flatMap((section) => section.fields)) {
          if (field.type === 'json' && visita[field.name] != null) {
            values[field.name] = JSON.stringify(visita[field.name], null, 2);
          }
        }
        this.form.patchValue(values, { emitEvent: false });
        this.carregarPlano(visita['plano_aplicacao']);
        this.carregarEvidencias(visita['registros_evidencias']);
        this.calcularTotais();
        if (!this.podeEditar) {
          this.form.disable({ emitEvent: false });
        }
        this.carregando = false;
      },
      error: (error) => {
        console.error('Erro ao carregar visita técnica:', error);
        this.mensagem = error.error?.message || 'Não foi possível carregar os dados da empresa.';
        this.mensagemErro = true;
        this.carregando = false;
      },
    });
  }

  get virtualConcluida(): boolean {
    return this.detalhes?.entrevista?.status_intvirtual === true;
  }

  get visitaTecnicaConcluida(): boolean {
    return !!this.detalhes?.entrevistaTecnica && this.detalhes.entrevista?.status_intvtec === true;
  }

  exportarPdf(): void {
    window.print();
  }

  adicionarItemPlano(): void {
    this.planoAplicacao.push(this.fb.group({
      descricao: [''],
      quantidade: [1],
      valor_unitario: [0],
    }));
  }

  removerItemPlano(index: number): void {
    this.planoAplicacao.removeAt(index);
    this.calcularTotais();
  }

  totalItem(index: number): number {
    const item = this.planoAplicacao.at(index).getRawValue();
    return this.numero(item['quantidade']) * this.numero(item['valor_unitario']);
  }

  get totalPlanoAplicacao(): number {
    return this.planoAplicacao.controls.reduce((total, _item, index) => total + this.totalItem(index), 0);
  }

  salvar(): void {
    if (!this.podeEditar) {
      this.mensagem = 'Somente o agente vinculado pode responder esta visita técnica.';
      this.mensagemErro = true;
      return;
    }
    if (!this.virtualConcluida) {
      this.mensagem = 'Conclua a entrevista virtual antes de registrar a visita técnica.';
      this.mensagemErro = true;
      return;
    }
    if (!this.detalhes?.atribuicao) {
      this.mensagem = 'Atribua um agente à empresa antes de preencher a visita.';
      this.mensagemErro = true;
      return;
    }
    if (this.form.invalid || this.salvando) {
      this.form.markAllAsTouched();
      return;
    }

    let dados: Record<string, unknown>;
    try {
      dados = this.prepararDados();
    } catch (error) {
      this.mensagem = error instanceof Error ? error.message : 'Revise os campos JSON informados.';
      this.mensagemErro = true;
      return;
    }

    this.salvando = true;
    this.mensagem = '';
    this.interviewService.salvarVisitaTecnica(this.cadastroId, dados).subscribe({
      next: (resposta) => {
        this.form.reset();
        this.planoAplicacao.clear();
        this.evidencias.clear();
        this.salvando = false;
        this.router.navigate(['/admin/entrevistas'], {
          state: { successMessage: 'Visita técnica concluída com sucesso.' },
        }).then((navegou) => {
          if (!navegou) {
            this.mensagem = `${resposta.message} Não foi possível voltar à lista automaticamente.`;
            this.mensagemErro = false;
          }
        }).catch((error) => {
          console.error('Visita salva, mas não foi possível voltar à lista:', error);
          this.mensagem = `${resposta.message} Não foi possível voltar à lista automaticamente.`;
          this.mensagemErro = false;
        });
      },
      error: (error) => {
        console.error('Erro ao salvar visita técnica:', error);
        this.mensagem = error.error?.message || 'Não foi possível salvar a visita técnica.';
        this.mensagemErro = true;
        this.salvando = false;
      },
    });
  }

  voltar(): void {
    this.router.navigate(['/admin/entrevistas']);
  }

  private prepararDados(): Record<string, unknown> {
    const values = this.form.getRawValue();
    const jsonFields = this.sections.flatMap((section) => section.fields)
      .filter((field) => field.type === 'json');
    const dados: Record<string, unknown> = { ...values };

    for (const field of jsonFields) {
      const raw = String(values[field.name] ?? '').trim();
      if (!raw) {
        dados[field.name] = null;
        continue;
      }
      try {
        dados[field.name] = JSON.parse(raw);
      } catch {
        throw new Error(`O campo "${field.label}" precisa conter um JSON válido.`);
      }
    }

    dados['plano_aplicacao'] = this.planoAplicacao.getRawValue();
    dados['total_plano_aplicacao'] = this.totalPlanoAplicacao;
    dados['registros_evidencias'] = this.evidencias.getRawValue();
    return dados;
  }

  private carregarPlano(value: unknown): void {
    this.planoAplicacao.clear();
    if (!Array.isArray(value)) return;
    for (const item of value) {
      if (item && typeof item === 'object') {
        this.planoAplicacao.push(this.fb.group({
          descricao: [(item as Record<string, unknown>)['descricao'] ?? ''],
          quantidade: [(item as Record<string, unknown>)['quantidade'] ?? 1],
          valor_unitario: [(item as Record<string, unknown>)['valor_unitario'] ?? 0],
        }));
      }
    }
  }

  private carregarEvidencias(value: unknown): void {
    this.evidencias.clear();
    const registros = Array.isArray(value) ? value : [];
    for (const tipo of this.evidenciasPadrao) {
      const existente = registros.find(
        (registro): registro is Record<string, unknown> =>
          !!registro && typeof registro === 'object' && registro['tipo'] === tipo,
      );
      this.evidencias.push(this.fb.group({
        tipo: [tipo],
        apresentado: [existente?.['apresentado'] === true],
        observacao: [existente?.['observacao'] ?? ''],
      }));
    }
  }

  private calcularTotais(): void {
    const get = (name: string) => this.numero(this.form.get(name)?.value);
    const set = (name: string, value: number | null) =>
      this.form.get(name)?.setValue(value, { emitEvent: false });

    const totalCustos = get('custo_mercadorias') + get('custo_insumos') + get('custo_outros_insumos');
    const lucroBruto = get('receitas_operacionais') - totalCustos;
    const totalDespesas = [
      'despesa_pessoal',
      'despesa_transporte',
      'despesa_agua_luz',
      'despesa_celular',
      'despesa_impostos',
      'despesa_aluguel',
      'despesa_emprestimos',
      'despesa_outros',
    ].reduce((total, field) => total + get(field), 0);
    const lucroLiquido = lucroBruto - totalDespesas - get('parcelas_dividas');
    const disponibilidade = lucroLiquido - get('pro_labore');
    const totalAtivo = [
      'caixa_bancos',
      'contas_receber',
      'estoques',
      'maquinas_equipamentos',
      'moveis_utensilios',
      'imoveis',
      'veiculos',
      'outros_ativos',
    ].reduce((total, field) => total + get(field), 0);
    const passivoExigivel = [
      'fornecedores',
      'emprestimos_curto_prazo',
      'obrigacoes_trabalhistas',
      'dividas_longo_prazo',
    ].reduce((total, field) => total + get(field), 0);
    const patrimonioLiquido = totalAtivo - passivoExigivel;

    set('total_custo_vendas', totalCustos);
    set('lucro_bruto', lucroBruto);
    set('total_despesas_operacionais', totalDespesas);
    set('lucro_liquido', lucroLiquido);
    set('disponibilidade_liquida', disponibilidade);
    set('total_ativo', totalAtivo);
    set('passivo_exigivel', passivoExigivel);
    set('patrimonio_liquido', patrimonioLiquido);
    set('total_passivo', passivoExigivel + patrimonioLiquido);

    const scores = this.riskFields.map((field) => this.form.get(field)?.value)
      .filter((value) => value !== '' && value !== null && value !== undefined)
      .map((value) => this.numero(value));
    if (scores.length !== this.riskFields.length) {
      set('pontuacao_total', null);
      set('pontuacao_media', null);
      set('faixa_risco', null);
      set('percentual_comprometimento', null);
      set('parcela_maxima', null);
      set('capacidade_pagamento_mensal', null);
      return;
    }

    const total = scores.reduce((sum, score) => sum + score, 0);
    const media = total / this.riskFields.length;
    const faixa = scores[this.riskFields.length - 1] === 0 || media < 1.26
      ? 4
      : media >= 2.51
        ? 1
        : media >= 1.76
          ? 2
          : 3;
    const percentual = faixa === 1 ? 70 : faixa === 2 ? 60 : faixa === 3 ? 50 : 0;
    const parcelaMaxima = Math.max(0, disponibilidade) * percentual / 100;

    set('pontuacao_total', total);
    set('pontuacao_media', Number(media.toFixed(2)));
    set('faixa_risco', faixa);
    set('percentual_comprometimento', percentual);
    set('parcela_maxima', parcelaMaxima);
    set('capacidade_pagamento_mensal', parcelaMaxima);
  }

  private numero(value: unknown): number {
    if (value === null || value === undefined || value === '') return 0;
    const parsed = Number(value);
    return Number.isFinite(parsed) ? parsed : 0;
  }

  private dataAtual(): string {
    const hoje = new Date();
    const mes = String(hoje.getMonth() + 1).padStart(2, '0');
    const dia = String(hoje.getDate()).padStart(2, '0');
    return `${hoje.getFullYear()}-${mes}-${dia}`;
  }
}

function yesNoOptions(): Array<{ value: boolean | string; label: string }> {
  return [
    { value: '', label: 'Selecione' },
    { value: true, label: 'Sim' },
    { value: false, label: 'Não' },
  ];
}

const impactOptions = [
  { value: '', label: 'Selecione' },
  { value: 3, label: 'Total' },
  { value: 2, label: 'Parcial' },
  { value: 1, label: 'Frágil' },
];
