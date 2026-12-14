import {
  AbstractControl,
  FormControl,
  FormGroup,
  Validators,
} from '@angular/forms';
import { Component, OnInit } from '@angular/core';
import { ActivatedRoute, Router } from '@angular/router';
import {
  EntrevistaDetalhes,
  InterviewService,
} from '../../../services/interview.service';
import { UserService } from '../../../services/user.service';
import { jsPDF } from 'jspdf';
import autoTable from 'jspdf-autotable';

interface InterviewField {
  name: string;
  label: string;
  type: 'text' | 'textarea' | 'number' | 'date' | 'select' | 'checkbox';
  options?: Array<{ value: string | number | boolean; label: string }>;
  hint?: string;
}

interface InterviewSection {
  title: string;
  description?: string;
  fields: InterviewField[];
}

@Component({
  selector: 'app-virtual-interview',
  standalone: false,
  templateUrl: './virtual-interview.component.html',
  styleUrl: './virtual-interview.component.css',
})
export class VirtualInterviewComponent implements OnInit {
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

  readonly sections: InterviewSection[] = [
    {
      title: '1. Identificação da entrevista',
      fields: [
        { name: 'data_entrevista', label: 'Data da entrevista', type: 'date' },
        {
          name: 'responsavel_entrevistado',
          label: 'Responsável entrevistado',
          type: 'text',
        },
        {
          name: 'funcao_entrevistado',
          label: 'Função do entrevistado',
          type: 'text',
        },
        {
          name: 'tempo_funcionamento',
          label: 'Tempo de funcionamento real',
          type: 'text',
        },
      ],
    },
    {
      title: '2. Conhecendo o negócio',
      description:
        'Comece pelo que a pessoa empreendedora faz, sem iniciar por definições de impacto.',
      fields: [
        {
          name: 'descricao_negocio',
          label: 'O que o negócio faz e quais produtos ou serviços oferece?',
          type: 'textarea',
        },
        {
          name: 'publico_consumidor',
          label:
            'Quem compra ou utiliza e como o negócio chega a essas pessoas?',
          type: 'textarea',
        },
        {
          name: 'funcionamento_negocio',
          label:
            'Como o negócio funciona hoje? Considere equipe, produção e atendimento.',
          type: 'textarea',
        },
      ],
    },
    {
      title: '3. Problema, solução e transformação',
      fields: [
        {
          name: 'problema_socioambiental',
          label:
            'Qual problema social e/ou ambiental o negócio busca enfrentar?',
          type: 'textarea',
        },
        {
          name: 'publico_beneficiado',
          label: 'Quem é beneficiado ou afetado pela solução?',
          type: 'textarea',
        },
        {
          name: 'solucao_problema',
          label: 'O que o negócio faz para enfrentar esse problema?',
          type: 'textarea',
        },
        {
          name: 'impacto_produto',
          label: 'O impacto aparece no produto ou serviço oferecido',
          type: 'checkbox',
        },
        {
          name: 'impacto_publico',
          label: 'A solução é direcionada a público ou território específico',
          type: 'checkbox',
        },
        {
          name: 'impacto_operacao',
          label: 'A forma de operar incorpora práticas de impacto',
          type: 'checkbox',
        },
        {
          name: 'impacto_cadeia_valor',
          label: 'O impacto aparece na cadeia de valor',
          type: 'checkbox',
        },
        {
          name: 'impacto_nao_identificado',
          label:
            'Ainda não está claro onde o impacto ocorre; aprofundar na visita',
          type: 'checkbox',
        },
      ],
    },
    {
      title: '4. Funcionamento e sustentabilidade econômica',
      fields: [
        {
          name: 'fontes_receita',
          label: 'Principais fontes de receita: o que vende e para quem?',
          type: 'textarea',
        },
      ],
    },
    {
      title: '5. Necessidade e aplicação do crédito',
      fields: [
        {
          name: 'necessidade_credito',
          label:
            'Qual necessidade do negócio pretende enfrentar com o crédito?',
          type: 'textarea',
        },
        {
          name: 'valor_credito',
          label: 'Valor aproximado necessário (R$)',
          type: 'number',
        },
      ],
    },
    {
      title: '6. Fechamento e lacunas para a visita',
      fields: [
        {
          name: 'lacunas_visita',
          label:
            'Pontos que devem ser observados ou verificados na visita técnica',
          type: 'textarea',
        },
        {
          name: 'observacoes',
          label: 'Orientações, dúvidas e observações finais',
          type: 'textarea',
        },
      ],
    },
    {
      title: '7. Análise de elegibilidade',
      description:
        'Registre sínteses objetivas sobre o impacto e os requisitos do programa.',
      fields: [
        {
          name: 'sintese_problema',
          label: 'Problema que o negócio declara enfrentar',
          type: 'textarea',
        },
        {
          name: 'sintese_solucao',
          label: 'Solução / atividade principal',
          type: 'textarea',
        },
        {
          name: 'sintese_publico',
          label: 'Público, território ou cadeia beneficiada',
          type: 'textarea',
        },
        {
          name: 'sintese_impacto',
          label: 'Como o impacto se relaciona ao negócio',
          type: 'textarea',
        },
        {
          name: 'sintese_receita',
          label: 'Principais fontes de receita',
          type: 'textarea',
        },
        {
          name: 'tipo_empreendimento',
          label: 'Enquadramento do empreendimento',
          type: 'select',
          options: [
            { value: '', label: 'Selecione' },
            { value: 'MEI', label: 'MEI' },
            { value: 'OSC', label: 'OSC' },
            { value: 'ME', label: 'ME' },
          ],
        },
        {
          name: 'cnpj_ativo',
          label: 'CNPJ em atividade?',
          type: 'select',
          options: [
            { value: '', label: 'Selecione' },
            { value: true, label: 'Sim' },
            { value: false, label: 'Não' },
          ],
        },
        {
          name: 'osc_mensuravel',
          label: 'Se OSC, o negócio funciona separadamente e é mensurável?',
          type: 'select',
          options: [
            { value: '', label: 'Não se aplica / selecione' },
            { value: true, label: 'Sim' },
            { value: false, label: 'Não' },
          ],
        },
        {
          name: 'consulta_serasa_empresa',
          label: 'Consulta SERASA da empresa',
          type: 'textarea',
        },
        {
          name: 'consulta_spc_socios',
          label: 'Consulta SPC dos sócios',
          type: 'textarea',
        },
        {
          name: 'outros_requisitos',
          label: 'Outros requisitos / pendências',
          type: 'textarea',
        },
        {
          name: 'status_elegibilidade',
          label: 'Situação ao encerrar a entrevista',
          type: 'select',
          options: [
            { value: '', label: 'Selecione' },
            { value: 1, label: 'Elegível' },
            { value: 2, label: 'Elegível, mas precisa complementação' },
            { value: 3, label: 'Não elegível' },
          ],
        },
      ],
    },
  ];

  readonly form = new FormGroup<Record<string, AbstractControl>>({});
  cadastroId = 0;
  detalhes: EntrevistaDetalhes | null = null;
  carregando = false;
  salvando = false;
  mensagem = '';
  mensagemErro = false;
  podeEditar = false;

  constructor(
    private interviewService: InterviewService,
    private userService: UserService,
    private route: ActivatedRoute,
    private router: Router,
  ) {
    for (const field of this.sections.flatMap((section) => section.fields)) {
      const validators =
        field.name === 'data_entrevista' ||
        field.name === 'responsavel_entrevistado'
          ? [Validators.required]
          : [];
      this.form.addControl(
        field.name,
        new FormControl(field.type === 'checkbox' ? false : '', validators),
      );
    }
  }

  ngOnInit(): void {
    this.cadastroId = Number(this.route.snapshot.paramMap.get('cadastroId'));
    if (!Number.isSafeInteger(this.cadastroId) || this.cadastroId <= 0) {
      this.mensagem =
        'Empresa inválida. Acesse este formulário pela lista de entrevistas.';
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
        this.form.patchValue(
          {
            data_entrevista: this.dataAtual(),
            responsavel_entrevistado: detalhes.empresa.nome_responsavel ?? '',
            ...detalhes.entrevistaVirtual,
          },
          { emitEvent: false },
        );
        if (!this.podeEditar) {
          this.form.disable({ emitEvent: false });
        }
        this.carregando = false;
      },
      error: (error) => {
        console.error('Erro ao carregar entrevista virtual:', error);
        this.mensagem =
          error.error?.message ||
          'Não foi possível carregar os dados da empresa.';
        this.mensagemErro = true;
        this.carregando = false;
      },
    });
  }

  salvar(): void {
    if (!this.podeEditar) {
      this.mensagem =
        'Somente o agente vinculado pode responder esta entrevista.';
      this.mensagemErro = true;
      return;
    }
    if (!this.detalhes?.atribuicao) {
      this.mensagem =
        'Atribua um agente à empresa antes de preencher a entrevista.';
      this.mensagemErro = true;
      return;
    }
    if (this.form.invalid || this.salvando) {
      this.form.markAllAsTouched();
      return;
    }

    this.salvando = true;
    this.mensagem = '';
    this.interviewService
      .salvarEntrevistaVirtual(this.cadastroId, this.form.getRawValue())
      .subscribe({
        next: (resposta) => {
          this.form.reset();
          this.salvando = false;
          this.router
            .navigate(['/admin/entrevistas'], {
              state: {
                successMessage: 'Entrevista virtual concluída com sucesso.',
              },
            })
            .then((navegou) => {
              if (!navegou) {
                this.mensagem = `${resposta.message} Não foi possível voltar à lista automaticamente.`;
                this.mensagemErro = false;
              }
            })
            .catch((error) => {
              console.error(
                'Entrevista salva, mas não foi possível voltar à lista:',
                error,
              );
              this.mensagem = `${resposta.message} Não foi possível voltar à lista automaticamente.`;
              this.mensagemErro = false;
            });
        },
        error: (error) => {
          console.error('Erro ao salvar entrevista virtual:', error);
          this.mensagem =
            error.error?.message ||
            'Não foi possível salvar a entrevista virtual.';
          this.mensagemErro = true;
          this.salvando = false;
        },
      });
  }

  voltar(): void {
    this.router.navigate(['/admin/entrevistas']);
  }

  get entrevistaExiste(): boolean {
    return (
      !!this.detalhes?.entrevistaVirtual &&
      this.detalhes.entrevista?.status_intvirtual === true
    );
  }

  async exportarPdf(): Promise<void> {
    if (
      !this.detalhes ||
      !this.entrevistaExiste ||
      this.exportandoPdf ||
      this.salvando
    ) {
      return;
    }

    this.exportandoPdf = true;
    this.mensagem = '';
    this.mensagemErro = false;

    try {
      // ==========================================================
      // CONFIGURAÇÕES DO DOCUMENTO
      // ==========================================================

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

      // Exporta os dados persistidos no banco.
      const dadosEntrevista: Record<string, unknown> = {
        ...detalhes.entrevistaVirtual,
      };

      const dataEmissao = new Date().toLocaleString('pt-BR');

      doc.setProperties({
        title: 'Entrevista Virtual - CredImpacto Adece',
        subject: 'Formulário de entrevista virtual',
        author: 'CredImpacto Adece',
        creator: 'Sistema CredImpacto',
        keywords: 'CredImpacto, Adece, SDE, Entrevista Virtual',
      });

      // ==========================================================
      // CARREGAMENTO DAS LOGOMARCAS
      // ==========================================================

      const [logoCredimpacto, logoAdece, logoSde] = await Promise.all([
        this.carregarImagemPdf(this.pdfLogos.credimpacto),
        this.carregarImagemPdf(this.pdfLogos.adece),
        this.carregarImagemPdf(this.pdfLogos.sde),
      ]);

      // ==========================================================
      // CABEÇALHO INSTITUCIONAL
      // ==========================================================

      const desenharCabecalho = (): void => {
        const linhaY = 32;
        const logoBottomY = linhaY - 2;
        const logoHeight = 12;
        const logoWidth =
          (logoHeight * logoAdece.naturalWidth) / logoAdece.naturalHeight;
        const logoCredimpactoScale = 1.2;
        const logoSdeScale = 0.8;

        // CredImpacto - esquerda
        this.adicionarLogoPdf(
          doc,
          logoCredimpacto,
          margin,
          logoBottomY - logoHeight * logoCredimpactoScale,
          logoWidth * logoCredimpactoScale,
          logoHeight * logoCredimpactoScale,
        );

        // Adece - centro
        this.adicionarLogoPdf(
          doc,
          logoAdece,
          (pageWidth - logoWidth) / 2,
          logoBottomY - logoHeight,
          logoWidth,
          logoHeight,
        );

        // SDE - direita
        this.adicionarLogoPdf(
          doc,
          logoSde,
          pageWidth - margin - logoWidth * logoSdeScale,
          logoBottomY - logoHeight * logoSdeScale,
          logoWidth * logoSdeScale,
          logoHeight * logoSdeScale,
        );

        // Linha institucional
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

        // Título
        doc.setFont('helvetica', 'bold');
        doc.setFontSize(16);
        doc.setTextColor(this.pdfColors.secondary);

        doc.text('ENTREVISTA VIRTUAL', pageWidth / 2, 42, { align: 'center' });

        // Subtítulo
        doc.setFont('helvetica', 'normal');
        doc.setFontSize(10);
        doc.setTextColor(this.pdfColors.muted);

        doc.text('Programa CredImpacto Adece', pageWidth / 2, 48, {
          align: 'center',
        });
      };

      // ==========================================================
      // IDENTIFICAÇÃO DO EMPREENDIMENTO
      // ==========================================================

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
        ['Telefone / WhatsApp', empresa.telefone || 'Não informado'],
      ];

      autoTable(doc, {
        startY: 55,

        head: [
          [
            {
              content: 'IDENTIFICAÇÃO DO EMPREENDIMENTO',
              colSpan: 2,
            },
          ],
        ],

        body: identificacao,

        theme: 'grid',

        margin: {
          top: 55,
          bottom: 20,
          left: margin,
          right: margin,
        },

        styles: {
          font: 'helvetica',
          fontSize: 10,
          cellPadding: 3,
          overflow: 'linebreak',
          valign: 'middle',
          textColor: this.pdfColors.text,
          lineColor: this.pdfColors.border,
          lineWidth: 0.15,
        },

        headStyles: {
          fillColor: this.pdfColors.secondary,
          textColor: this.pdfColors.white,
          fontStyle: 'bold',
          fontSize: 10,
          halign: 'left',
        },

        alternateRowStyles: {
          fillColor: this.pdfColors.surface,
        },

        columnStyles: {
          0: {
            cellWidth: 76,
            fontStyle: 'bold',
          },
          1: {
            cellWidth: contentWidth - 76,
          },
        },

        rowPageBreak: 'avoid',
      });

      // ==========================================================
      // SEÇÕES DO FORMULÁRIO
      // ==========================================================

      let currentY = this.obterFinalTabelaPdf(doc, 55) + 7;

      for (const section of this.sections) {
        const pageHeight = doc.internal.pageSize.getHeight();

        // Evita iniciar uma seção muito próxima ao rodapé.
        if (currentY + 30 > pageHeight - 20) {
          doc.addPage();
          currentY = 55;
        }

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

        // Descrição orientativa da seção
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

        // Perguntas e respostas
        for (const field of section.fields) {
          const valor = dadosEntrevista[field.name];

          const resposta = this.formatarValorPdf(field, valor);

          // Pergunta
          body.push([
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
          ]);

          // Resposta
          body.push([
            {
              content: resposta,
              styles: {
                fontStyle: 'normal',
                fontSize: 10,
                fillColor: this.pdfColors.white,
                textColor: this.pdfColors.text,
                cellPadding: 3.5,
              },
            },
          ]);
        }

        autoTable(doc, {
          startY: currentY,

          head: [
            [
              {
                content: section.title,
              },
            ],
          ],

          body,

          theme: 'grid',

          margin: {
            top: 55,
            bottom: 20,
            left: margin,
            right: margin,
          },

          styles: {
            font: 'helvetica',
            fontSize: 10,
            cellPadding: 3,
            overflow: 'linebreak',
            valign: 'top',
            textColor: this.pdfColors.text,
            lineColor: this.pdfColors.border,
            lineWidth: 0.15,
          },

          headStyles: {
            fillColor: this.pdfColors.secondary,
            textColor: this.pdfColors.white,
            fontStyle: 'bold',
            fontSize: 11,
            halign: 'left',
            cellPadding: 4,
          },

          columnStyles: {
            0: {
              cellWidth: contentWidth,
            },
          },

          showHead: 'everyPage',
          pageBreak: 'auto',
          rowPageBreak: 'avoid',
        });

        currentY = this.obterFinalTabelaPdf(doc, currentY) + 7;
      }

      // ==========================================================
      // CABEÇALHO E RODAPÉ EM TODAS AS PÁGINAS
      // ==========================================================

      const totalPaginas = doc.getNumberOfPages();

      for (let pagina = 1; pagina <= totalPaginas; pagina++) {
        doc.setPage(pagina);

        const pageHeight = doc.internal.pageSize.getHeight();

        desenharCabecalho();

        // Linha do rodapé
        doc.setDrawColor(this.pdfColors.primary);
        doc.setLineWidth(0.4);

        doc.line(margin, pageHeight - 16, pageWidth - margin, pageHeight - 16);

        doc.setFont('helvetica', 'normal');
        doc.setFontSize(8);
        doc.setTextColor(this.pdfColors.muted);

        doc.text(
          'CredImpacto Adece | Entrevista virtual',
          margin,
          pageHeight - 11,
        );

        doc.text(`Emitido em: ${dataEmissao}`, margin, pageHeight - 6);

        doc.text(
          `Página ${pagina} de ${totalPaginas}`,
          pageWidth - margin,
          pageHeight - 11,
          { align: 'right' },
        );
      }

      // ==========================================================
      // NOME DO ARQUIVO E DOWNLOAD
      // ==========================================================

      const nomeEmpresa = this.normalizarNomeArquivo(
        empresa.nome_empreendimento || 'empreendimento',
      );

      const dataArquivo = this.dataAtual();

      doc.save(`entrevista_virtual_${nomeEmpresa}_${dataArquivo}.pdf`);

      this.mensagem = 'PDF gerado com sucesso.';
      this.mensagemErro = false;
    } catch (error) {
      console.error('Erro ao exportar entrevista virtual:', error);

      this.mensagem = 'Não foi possível gerar o PDF da entrevista virtual.';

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
    const larguraOriginal = imagem.naturalWidth;
    const alturaOriginal = imagem.naturalHeight;

    const escala = Math.min(
      maxWidth / larguraOriginal,
      maxHeight / alturaOriginal,
    );

    const largura = larguraOriginal * escala;
    const altura = alturaOriginal * escala;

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

  private formatarValorPdf(
    field: InterviewSection['fields'][number],
    valor: unknown,
  ): string {
    // ==========================================================
    // VALORES NÃO INFORMADOS
    // ==========================================================

    if (
      valor === null ||
      valor === undefined ||
      (typeof valor === 'string' && valor.trim() === '')
    ) {
      if (field.name === 'osc_mensuravel') {
        return 'Não se aplica / não informado';
      }

      return 'Não informado';
    }

    // ==========================================================
    // CHECKBOX
    // ==========================================================

    if (field.type === 'checkbox') {
      return valor === true || valor === 'true' || valor === 1 || valor === '1'
        ? 'Sim'
        : 'Não';
    }

    // ==========================================================
    // SELECT
    // ==========================================================

    if (field.type === 'select') {
      const option = field.options?.find(
        (item) => item.value === valor || String(item.value) === String(valor),
      );

      if (option) {
        return option.label;
      }

      return String(valor);
    }

    // ==========================================================
    // DATA
    // ==========================================================

    if (field.type === 'date') {
      const data = String(valor);

      const partes = data.match(/^(\d{4})-(\d{2})-(\d{2})/);

      if (partes) {
        return `${partes[3]}/${partes[2]}/${partes[1]}`;
      }

      return data;
    }

    // ==========================================================
    // VALOR MONETÁRIO
    // ==========================================================

    if (field.name === 'valor_credito') {
      const numero = Number(valor);

      if (!Number.isFinite(numero)) {
        return String(valor);
      }

      return new Intl.NumberFormat('pt-BR', {
        style: 'currency',
        currency: 'BRL',
      }).format(numero);
    }

    // ==========================================================
    // NÚMEROS
    // ==========================================================

    if (field.type === 'number') {
      const numero = Number(valor);

      if (!Number.isFinite(numero)) {
        return String(valor);
      }

      return new Intl.NumberFormat('pt-BR', {
        maximumFractionDigits: 2,
      }).format(numero);
    }

    // ==========================================================
    // BOOLEANOS
    // ==========================================================

    if (typeof valor === 'boolean') {
      return valor ? 'Sim' : 'Não';
    }

    // ==========================================================
    // TEXTOS E TEXTAREAS
    // ==========================================================

    return String(valor).trim();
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

  private dataAtual(): string {
    const hoje = new Date();
    const mes = String(hoje.getMonth() + 1).padStart(2, '0');
    const dia = String(hoje.getDate()).padStart(2, '0');
    return `${hoje.getFullYear()}-${mes}-${dia}`;
  }
}
