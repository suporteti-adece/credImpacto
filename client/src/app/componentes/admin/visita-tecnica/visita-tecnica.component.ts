import { AbstractControl, FormArray, FormBuilder, FormControl, FormGroup, Validators } from '@angular/forms';
import { Component, OnInit } from '@angular/core';
import { ActivatedRoute, Router } from '@angular/router';
import { EntrevistaDetalhes, InterviewService } from '../../../services/interview.service';
import { UserService } from '../../../services/user.service';
import { jsPDF } from 'jspdf';
import autoTable from 'jspdf-autotable';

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
  exportandoPdf = false;

  private readonly pdfColors = {
    primary: '#00aabd',
    secondary: '#007a8a',
    accent: '#c1d12e',
    text: '#333333',
    muted: '#78838d',
    surface: '#f1f7f8',
    border: '#e5e7eb',
    white: '#ffffff',
  };

  private readonly pdfLogos = {
    credimpacto: 'assets/imgs/logos/LOGO CREDIMPACITO ADECE H.png',
    sde: 'assets/imgs/logos/Logo-SDE---Horizontal.png',
    adece: 'assets/imgs/logos/logo_adece.png',
  };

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

  async exportarPdf(): Promise<void> {
    if (
      !this.detalhes ||
      !this.visitaTecnicaConcluida ||
      this.exportandoPdf ||
      this.salvando
    ) {
      return;
    }

    this.exportandoPdf = true;
    this.mensagem = '';
    this.mensagemErro = false;

    try {
      const doc = new jsPDF({
        orientation: 'portrait',
        unit: 'mm',
        format: 'a4',
        compress: true,
      });

      const pageWidth = doc.internal.pageSize.getWidth();
      const margin = 14;
      const contentWidth = pageWidth - margin * 2;
      const detalhes = this.detalhes;
      const empresa = detalhes.empresa;
      const dadosVisita: Record<string, unknown> = {
        ...detalhes.entrevistaTecnica,
      };
      const dataEmissao = new Date().toLocaleString('pt-BR');

      doc.setProperties({
        title: 'Visita Técnica - CredImpacto Adece',
        subject: 'Formulário de visita técnica e parecer',
        author: 'CredImpacto Adece',
        creator: 'Sistema CredImpacto',
        keywords: 'CredImpacto, Adece, SDE, Visita Técnica',
      });

      const [logoCredimpacto, logoAdece, logoSde] = await Promise.all([
        this.carregarImagemPdf(this.pdfLogos.credimpacto),
        this.carregarImagemPdf(this.pdfLogos.adece),
        this.carregarImagemPdf(this.pdfLogos.sde),
      ]);

      const desenharCabecalho = (): void => {
        const linhaY = 32;
        const logoBottomY = linhaY - 2;
        const logoHeight = 12;
        const logoWidth =
          (logoHeight * logoAdece.naturalWidth) / logoAdece.naturalHeight;
        const logoCredimpactoScale = 1.2;
        const logoSdeScale = 0.8;

        this.adicionarLogoPdf(
          doc,
          logoCredimpacto,
          margin,
          logoBottomY - logoHeight * logoCredimpactoScale,
          logoWidth * logoCredimpactoScale,
          logoHeight * logoCredimpactoScale,
        );
        this.adicionarLogoPdf(
          doc,
          logoAdece,
          (pageWidth - logoWidth) / 2,
          logoBottomY - logoHeight,
          logoWidth,
          logoHeight,
        );
        this.adicionarLogoPdf(
          doc,
          logoSde,
          pageWidth - margin - logoWidth * logoSdeScale,
          logoBottomY - logoHeight * logoSdeScale,
          logoWidth * logoSdeScale,
          logoHeight * logoSdeScale,
        );

        doc.setFillColor(this.pdfColors.primary);
        doc.rect(margin, linhaY, contentWidth * 0.55, 1.5, 'F');
        doc.setFillColor(this.pdfColors.secondary);
        doc.rect(
          margin + contentWidth * 0.55,
          linhaY,
          contentWidth * 0.3,
          1.5,
          'F',
        );
        doc.setFillColor(this.pdfColors.accent);
        doc.rect(
          margin + contentWidth * 0.85,
          linhaY,
          contentWidth * 0.15,
          1.5,
          'F',
        );

        doc.setFont('helvetica', 'bold');
        doc.setFontSize(16);
        doc.setTextColor(this.pdfColors.secondary);
        doc.text('VISITA TÉCNICA E PARECER', pageWidth / 2, 42, {
          align: 'center',
        });

        doc.setFont('helvetica', 'normal');
        doc.setFontSize(10);
        doc.setTextColor(this.pdfColors.muted);
        doc.text('Programa CredImpacto Adece', pageWidth / 2, 48, {
          align: 'center',
        });
      };

      const tableMargin = {
        top: 55,
        bottom: 20,
        left: margin,
        right: margin,
      };
      const commonStyles = {
        font: 'helvetica' as const,
        fontSize: 10,
        cellPadding: 3,
        overflow: 'linebreak' as const,
        valign: 'middle' as const,
        textColor: this.pdfColors.text,
        lineColor: this.pdfColors.border,
        lineWidth: 0.15,
      };
      const commonHeadStyles = {
        fillColor: this.pdfColors.secondary,
        textColor: this.pdfColors.white,
        fontStyle: 'bold' as const,
        fontSize: 10,
        halign: 'left' as const,
      };

      const identificacao: string[][] = [
        [
          'Agente territorial',
          detalhes.atribuicao?.ass_atribuicao_agente?.nome ||
            'Sem agente atribuído',
        ],
        [
          'Empreendimento / nome fantasia',
          empresa.nome_empreendimento || 'Não informado',
        ],
        [
          'Razão social / responsável cadastrado',
          empresa.nome_responsavel || 'Não informado',
        ],
        ['CNPJ', empresa.cnpj || 'Não informado'],
        [
          'Município',
          empresa.ass_cadastro_cidade?.nome_municipio || 'Não informado',
        ],
        [
          'Região de planejamento',
          empresa.ass_cadastro_cidade?.ass_municipio_regiao?.nome ||
            'Não informado',
        ],
        [
          'Endereço cadastrado',
          [empresa.rua, empresa.numero, empresa.bairro]
            .filter(Boolean)
            .join(', ') || 'Não informado',
        ],
      ];

      autoTable(doc, {
        startY: 55,
        head: [[{ content: 'IDENTIFICAÇÃO DO EMPREENDIMENTO', colSpan: 2 }]],
        body: identificacao,
        theme: 'grid',
        margin: tableMargin,
        styles: commonStyles,
        headStyles: commonHeadStyles,
        alternateRowStyles: { fillColor: this.pdfColors.surface },
        columnStyles: {
          0: { cellWidth: 76, fontStyle: 'bold' },
          1: { cellWidth: contentWidth - 76 },
        },
        rowPageBreak: 'avoid',
      });

      let currentY = this.obterFinalTabelaPdf(doc, 55) + 7;

      for (const section of this.sections) {
        const body: {
          content: string;
          styles?: {
            fontStyle?: 'bold' | 'normal' | 'italic';
            fillColor?: string;
            textColor?: string;
            fontSize?: number;
            cellPadding?: number;
          };
        }[][] = [];

        if (section.description) {
          body.push([
            {
              content: section.description,
              styles: {
                fontStyle: 'italic',
                fontSize: 9,
                textColor: this.pdfColors.muted,
                fillColor: this.pdfColors.surface,
                cellPadding: 3,
              },
            },
          ]);
        }

        for (const field of section.fields) {
          body.push(
            [
              {
                content: field.label,
                styles: {
                  fontStyle: 'bold',
                  fontSize: 10,
                  fillColor: this.pdfColors.surface,
                  textColor: this.pdfColors.secondary,
                  cellPadding: 3,
                },
              },
            ],
            [
              {
                content: this.formatarValorPdf(field, dadosVisita[field.name]),
                styles: {
                  fontStyle: 'normal',
                  fontSize: 10,
                  fillColor: this.pdfColors.white,
                  textColor: this.pdfColors.text,
                  cellPadding: 3.5,
                },
              },
            ],
          );
        }

        autoTable(doc, {
          startY: currentY,
          head: [[{ content: section.title }]],
          body,
          theme: 'grid',
          margin: tableMargin,
          styles: {
            ...commonStyles,
            valign: 'top',
          },
          headStyles: {
            ...commonHeadStyles,
            fontSize: 11,
            cellPadding: 4,
          },
          columnStyles: { 0: { cellWidth: contentWidth } },
          showHead: 'everyPage',
          pageBreak: 'auto',
          rowPageBreak: 'avoid',
        });

        currentY = this.obterFinalTabelaPdf(doc, currentY) + 7;
      }

      const planoAplicacao = Array.isArray(dadosVisita['plano_aplicacao'])
        ? dadosVisita['plano_aplicacao'].filter(
            (item): item is Record<string, unknown> =>
              !!item && typeof item === 'object',
          )
        : [];
      const linhasPlano = planoAplicacao.map((item) => {
        const quantidade = this.numero(item['quantidade']);
        const valorUnitario = this.numero(item['valor_unitario']);
        return [
          String(item['descricao'] || 'Não informado'),
          this.formatarNumeroPdf(quantidade),
          this.formatarMoedaPdf(valorUnitario),
          this.formatarMoedaPdf(quantidade * valorUnitario),
        ];
      });
      const totalPlano = planoAplicacao.reduce(
        (total, item) =>
          total +
          this.numero(item['quantidade']) *
            this.numero(item['valor_unitario']),
        0,
      );

      autoTable(doc, {
        startY: currentY,
        head: [
          [{ content: '5.4. PLANO DE APLICAÇÃO DO CRÉDITO', colSpan: 4 }],
          ['Produto / mercadoria / serviço', 'Quantidade', 'Valor unitário', 'Valor total'],
        ],
        body: [
          ...(linhasPlano.length
            ? linhasPlano
            : [['Nenhum item informado', '—', '—', '—']]),
          [
            {
              content: 'Total do plano',
              colSpan: 3,
              styles: { fontStyle: 'bold' },
            },
            this.formatarMoedaPdf(totalPlano),
          ],
        ],
        theme: 'grid',
        margin: tableMargin,
        styles: commonStyles,
        headStyles: commonHeadStyles,
        columnStyles: {
          0: { cellWidth: contentWidth * 0.46 },
          1: { cellWidth: contentWidth * 0.16, halign: 'right' },
          2: { cellWidth: contentWidth * 0.19, halign: 'right' },
          3: { cellWidth: contentWidth * 0.19, halign: 'right' },
        },
        rowPageBreak: 'avoid',
      });
      currentY = this.obterFinalTabelaPdf(doc, currentY) + 7;

      const registros = Array.isArray(dadosVisita['registros_evidencias'])
        ? dadosVisita['registros_evidencias'].filter(
            (item): item is Record<string, unknown> =>
              !!item && typeof item === 'object',
          )
        : [];
      const linhasEvidencias = this.evidenciasPadrao.map((tipo) => {
        const registro = registros.find((item) => item['tipo'] === tipo);
        const apresentado =
          registro?.['apresentado'] === true ||
          registro?.['apresentado'] === 'true';
        return [
          tipo,
          apresentado ? 'Sim' : 'Não',
          String(registro?.['observacao'] || '—'),
        ];
      });

      autoTable(doc, {
        startY: currentY,
        head: [
          [{ content: '6.3. REGISTROS E EVIDÊNCIAS APRESENTADOS', colSpan: 3 }],
          ['Registro', 'Apresentado', 'Observação'],
        ],
        body: linhasEvidencias,
        theme: 'grid',
        margin: tableMargin,
        styles: commonStyles,
        headStyles: commonHeadStyles,
        columnStyles: {
          0: { cellWidth: contentWidth * 0.4 },
          1: { cellWidth: contentWidth * 0.2, halign: 'center' },
          2: { cellWidth: contentWidth * 0.4 },
        },
        rowPageBreak: 'avoid',
      });

      const totalPaginas = doc.getNumberOfPages();
      for (let pagina = 1; pagina <= totalPaginas; pagina++) {
        doc.setPage(pagina);
        const pageHeight = doc.internal.pageSize.getHeight();
        desenharCabecalho();

        doc.setDrawColor(this.pdfColors.primary);
        doc.setLineWidth(0.4);
        doc.line(margin, pageHeight - 16, pageWidth - margin, pageHeight - 16);

        doc.setFont('helvetica', 'normal');
        doc.setFontSize(8);
        doc.setTextColor(this.pdfColors.muted);
        doc.text('CredImpacto Adece | Visita técnica', margin, pageHeight - 11);
        doc.text(`Emitido em: ${dataEmissao}`, margin, pageHeight - 6);
        doc.text(
          `Página ${pagina} de ${totalPaginas}`,
          pageWidth - margin,
          pageHeight - 11,
          { align: 'right' },
        );
      }

      const nomeEmpresa = this.normalizarNomeArquivo(
        empresa.nome_empreendimento || 'empreendimento',
      );
      doc.save(`visita_tecnica_${nomeEmpresa}_${this.dataAtual()}.pdf`);

      this.mensagem = 'PDF gerado com sucesso.';
      this.mensagemErro = false;
    } catch (error) {
      console.error('Erro ao exportar visita técnica:', error);
      this.mensagem = 'Não foi possível gerar o PDF da visita técnica.';
      this.mensagemErro = true;
    } finally {
      this.exportandoPdf = false;
    }
  }

  private carregarImagemPdf(caminho: string): Promise<HTMLImageElement> {
    return new Promise((resolve, reject) => {
      const imagem = new Image();

      imagem.onload = () => resolve(imagem);
      imagem.onerror = () => {
        reject(new Error(`Não foi possível carregar a imagem: ${caminho}`));
      };
      imagem.src = new URL(caminho, document.baseURI).href;
    });
  }

  private adicionarLogoPdf(
    doc: jsPDF,
    imagem: HTMLImageElement,
    x: number,
    y: number,
    maxWidth: number,
    maxHeight: number,
  ): void {
    const escala = Math.min(
      maxWidth / imagem.naturalWidth,
      maxHeight / imagem.naturalHeight,
    );
    const largura = imagem.naturalWidth * escala;
    const altura = imagem.naturalHeight * escala;
    const posicaoX = x + (maxWidth - largura) / 2;
    const posicaoY = y + maxHeight - altura;

    doc.addImage(imagem, 'PNG', posicaoX, posicaoY, largura, altura);
  }

  private obterFinalTabelaPdf(doc: jsPDF, fallback: number): number {
    const documento = doc as jsPDF & {
      lastAutoTable?: {
        finalY?: number;
      };
    };

    return documento.lastAutoTable?.finalY ?? fallback;
  }

  private formatarValorPdf(field: VisitField, valor: unknown): string {
    if (
      valor === null ||
      valor === undefined ||
      (typeof valor === 'string' && valor.trim() === '')
    ) {
      return 'Não informado';
    }

    if (field.type === 'select') {
      const option = field.options?.find(
        (item) => item.value === valor || String(item.value) === String(valor),
      );
      return option?.label ?? String(valor);
    }

    if (field.type === 'date') {
      const partes = String(valor).match(/^(\d{4})-(\d{2})-(\d{2})/);
      return partes ? `${partes[3]}/${partes[2]}/${partes[1]}` : String(valor);
    }

    if (field.type === 'number') {
      const numero = Number(valor);
      if (!Number.isFinite(numero)) return String(valor);

      if (field.name === 'percentual_comprometimento') {
        return `${this.formatarNumeroPdf(numero)}%`;
      }

      if (
        field.name.startsWith('risco_') ||
        [
          'pontuacao_total',
          'pontuacao_media',
          'faixa_risco',
          'status_parecer',
        ].includes(field.name)
      ) {
        return this.formatarNumeroPdf(numero);
      }

      return this.formatarMoedaPdf(numero);
    }

    if (field.type === 'json' && typeof valor !== 'string') {
      return JSON.stringify(valor, null, 2);
    }

    return String(valor).trim();
  }

  private formatarNumeroPdf(valor: number): string {
    return new Intl.NumberFormat('pt-BR', {
      maximumFractionDigits: 2,
    }).format(valor);
  }

  private formatarMoedaPdf(valor: number): string {
    return new Intl.NumberFormat('pt-BR', {
      style: 'currency',
      currency: 'BRL',
    }).format(valor);
  }

  private normalizarNomeArquivo(nome: string): string {
    return (
      nome
        .normalize('NFD')
        .replace(/[\u0300-\u036f]/g, '')
        .toLowerCase()
        .replace(/[^a-z0-9]+/g, '_')
        .replace(/^_+|_+$/g, '')
        .substring(0, 100) || 'empreendimento'
    );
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
