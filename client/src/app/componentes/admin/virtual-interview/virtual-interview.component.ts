import { AbstractControl, FormControl, FormGroup, Validators } from '@angular/forms';
import { Component, OnInit } from '@angular/core';
import { ActivatedRoute, Router } from '@angular/router';
import { EntrevistaDetalhes, InterviewService } from '../../../services/interview.service';
import { UserService } from '../../../services/user.service';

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
  readonly sections: InterviewSection[] = [
    {
      title: '1. Identificação da entrevista',
      fields: [
        { name: 'data_entrevista', label: 'Data da entrevista', type: 'date' },
        { name: 'responsavel_entrevistado', label: 'Responsável entrevistado', type: 'text' },
        { name: 'funcao_entrevistado', label: 'Função do entrevistado', type: 'text' },
        { name: 'tempo_funcionamento', label: 'Tempo de funcionamento real', type: 'text' },
      ],
    },
    {
      title: '2. Conhecendo o negócio',
      description: 'Comece pelo que a pessoa empreendedora faz, sem iniciar por definições de impacto.',
      fields: [
        { name: 'descricao_negocio', label: 'O que o negócio faz e quais produtos ou serviços oferece?', type: 'textarea' },
        { name: 'publico_consumidor', label: 'Quem compra ou utiliza e como o negócio chega a essas pessoas?', type: 'textarea' },
        { name: 'funcionamento_negocio', label: 'Como o negócio funciona hoje? Considere equipe, produção e atendimento.', type: 'textarea' },
      ],
    },
    {
      title: '3. Problema, solução e transformação',
      fields: [
        { name: 'problema_socioambiental', label: 'Qual problema social e/ou ambiental o negócio busca enfrentar?', type: 'textarea' },
        { name: 'publico_beneficiado', label: 'Quem é beneficiado ou afetado pela solução?', type: 'textarea' },
        { name: 'solucao_problema', label: 'O que o negócio faz para enfrentar esse problema?', type: 'textarea' },
        { name: 'impacto_produto', label: 'O impacto aparece no produto ou serviço oferecido', type: 'checkbox' },
        { name: 'impacto_publico', label: 'A solução é direcionada a público ou território específico', type: 'checkbox' },
        { name: 'impacto_operacao', label: 'A forma de operar incorpora práticas de impacto', type: 'checkbox' },
        { name: 'impacto_cadeia_valor', label: 'O impacto aparece na cadeia de valor', type: 'checkbox' },
        { name: 'impacto_nao_identificado', label: 'Ainda não está claro onde o impacto ocorre; aprofundar na visita', type: 'checkbox' },
      ],
    },
    {
      title: '4. Funcionamento e sustentabilidade econômica',
      fields: [
        { name: 'fontes_receita', label: 'Principais fontes de receita: o que vende e para quem?', type: 'textarea' },
      ],
    },
    {
      title: '5. Necessidade e aplicação do crédito',
      fields: [
        { name: 'necessidade_credito', label: 'Qual necessidade do negócio pretende enfrentar com o crédito?', type: 'textarea' },
        { name: 'valor_credito', label: 'Valor aproximado necessário (R$)', type: 'number' },
      ],
    },
    {
      title: '6. Fechamento e lacunas para a visita',
      fields: [
        { name: 'lacunas_visita', label: 'Pontos que devem ser observados ou verificados na visita técnica', type: 'textarea' },
        { name: 'observacoes', label: 'Orientações, dúvidas e observações finais', type: 'textarea' },
      ],
    },
    {
      title: '7. Análise de elegibilidade',
      description: 'Registre sínteses objetivas sobre o impacto e os requisitos do programa.',
      fields: [
        { name: 'sintese_problema', label: 'Problema que o negócio declara enfrentar', type: 'textarea' },
        { name: 'sintese_solucao', label: 'Solução / atividade principal', type: 'textarea' },
        { name: 'sintese_publico', label: 'Público, território ou cadeia beneficiada', type: 'textarea' },
        { name: 'sintese_impacto', label: 'Como o impacto se relaciona ao negócio', type: 'textarea' },
        { name: 'sintese_receita', label: 'Principais fontes de receita', type: 'textarea' },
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
        { name: 'consulta_serasa_empresa', label: 'Consulta SERASA da empresa', type: 'textarea' },
        { name: 'consulta_spc_socios', label: 'Consulta SPC dos sócios', type: 'textarea' },
        { name: 'outros_requisitos', label: 'Outros requisitos / pendências', type: 'textarea' },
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
      const validators = field.name === 'data_entrevista' || field.name === 'responsavel_entrevistado'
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
        this.mensagem = error.error?.message || 'Não foi possível carregar os dados da empresa.';
        this.mensagemErro = true;
        this.carregando = false;
      },
    });
  }

  salvar(): void {
    if (!this.podeEditar) {
      this.mensagem = 'Somente o agente vinculado pode responder esta entrevista.';
      this.mensagemErro = true;
      return;
    }
    if (!this.detalhes?.atribuicao) {
      this.mensagem = 'Atribua um agente à empresa antes de preencher a entrevista.';
      this.mensagemErro = true;
      return;
    }
    if (this.form.invalid || this.salvando) {
      this.form.markAllAsTouched();
      return;
    }

    this.salvando = true;
    this.mensagem = '';
    this.interviewService.salvarEntrevistaVirtual(
      this.cadastroId,
      this.form.getRawValue(),
    ).subscribe({
      next: (resposta) => {
        this.form.reset();
        this.salvando = false;
        this.router.navigate(['/admin/entrevistas'], {
          state: { successMessage: 'Entrevista virtual concluída com sucesso.' },
        }).then((navegou) => {
          if (!navegou) {
            this.mensagem = `${resposta.message} Não foi possível voltar à lista automaticamente.`;
            this.mensagemErro = false;
          }
        }).catch((error) => {
          console.error('Entrevista salva, mas não foi possível voltar à lista:', error);
          this.mensagem = `${resposta.message} Não foi possível voltar à lista automaticamente.`;
          this.mensagemErro = false;
        });
      },
      error: (error) => {
        console.error('Erro ao salvar entrevista virtual:', error);
        this.mensagem = error.error?.message || 'Não foi possível salvar a entrevista virtual.';
        this.mensagemErro = true;
        this.salvando = false;
      },
    });
  }

  voltar(): void {
    this.router.navigate(['/admin/entrevistas']);
  }

  get entrevistaExiste(): boolean {
    return !!this.detalhes?.entrevistaVirtual && this.detalhes.entrevista?.status_intvirtual === true;
  }

  exportarPdf(): void {
    window.print();
  }

  private dataAtual(): string {
    const hoje = new Date();
    const mes = String(hoje.getMonth() + 1).padStart(2, '0');
    const dia = String(hoje.getDate()).padStart(2, '0');
    return `${hoje.getFullYear()}-${mes}-${dia}`;
  }
}
