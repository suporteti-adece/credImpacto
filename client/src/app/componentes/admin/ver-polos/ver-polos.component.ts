import { Component, OnInit } from '@angular/core';
import { FormBuilder, FormGroup, Validators } from '@angular/forms';
import { CadastroPoloService } from '../../../services/cadastro-polo.service';
import { CadastroService } from '../../../services/cadastro.service';
import { Polo, PoloComAssociacoes } from '../../../model/polo.model';

interface CidadeOption {
  id: number;
  nome_municipio: string;
}

interface BairroOption {
  id: number;
  nome_bairro: string;
}

@Component({
  selector: 'app-ver-polos',
  standalone: false,
  templateUrl: './ver-polos.component.html',
  styleUrl: './ver-polos.component.css',
})
export class VerPolosComponent implements OnInit {
  polos: PoloComAssociacoes[] = [];
  city_list: CidadeOption[] = [];
  bairrosFortaleza: BairroOption[] = [];
  cidadesSelecionadas: CidadeOption[] = [];
  bairrosSelecionados: BairroOption[] = [];
  poloForm: FormGroup;
  poloEmEdicao: PoloComAssociacoes | null = null;
  carregando = false;
  carregandoCidades = false;
  carregandoBairros = false;
  salvando = false;
  erroCidades = false;
  erroBairros = false;
  fortalezaSelecionada = false;
  mensagem = '';

  constructor(
    private fb: FormBuilder,
    private cadastroPoloService: CadastroPoloService,
    private cadastroService: CadastroService,
  ) {
    this.poloForm = this.fb.group({
      nome_polo: ['', Validators.required],
    });
  }

  ngOnInit(): void {
    this.carregarPolos();
  }

  get nomePoloControl() {
    return this.poloForm.get('nome_polo');
  }

  carregarPolos(): void {
    this.carregando = true;
    this.cadastroPoloService.listarPolos().subscribe({
      next: (polos) => {
        this.polos = polos;
        this.carregando = false;
      },
      error: (erro) => {
        console.error('Erro ao carregar polos:', erro);
        this.mensagem = 'Não foi possível carregar os polos cadastrados.';
        this.carregando = false;
      },
    });
  }

  editarPolo(polo: PoloComAssociacoes): void {
    this.poloEmEdicao = polo;
    this.poloForm.patchValue({ nome_polo: polo.nome_polo });
    this.mensagem = '';
    this.erroCidades = false;
    this.erroBairros = false;
    this.cidadesSelecionadas = [];
    this.bairrosSelecionados = [];
    this.bairrosFortaleza = [];
    this.fortalezaSelecionada = false;
    this.carregandoCidades = true;

    this.cadastroService
      .getCitys(`takecitys?disponiveisPolo=true&poloId=${polo.id}`)
      .subscribe({
        next: (cidades: CidadeOption[]) => {
          this.city_list = cidades;

          const cidadeFortaleza = polo.ass_polo_bairro
            .map((bairro) => bairro.ass_bairro_cidade)
            .find(
              (cidade) =>
                cidade?.nome_municipio.trim().toLowerCase() === 'fortaleza',
            );
          const cidadesIds = new Set(
            polo.ass_polo_cidade.map((cidade) => cidade.id),
          );

          if (cidadeFortaleza) {
            cidadesIds.add(cidadeFortaleza.id);
          }

          this.cidadesSelecionadas = this.city_list.filter((cidade) =>
            cidadesIds.has(cidade.id),
          );
          this.fortalezaSelecionada = this.cidadesSelecionadas.some(
            (cidade) => this.ehFortaleza(cidade),
          );
          this.carregandoCidades = false;

          if (this.fortalezaSelecionada) {
            const bairrosIds = polo.ass_polo_bairro.map((bairro) => bairro.id);
            this.carregarBairrosFortaleza(bairrosIds);
          }
        },
        error: (erro) => {
          console.error('Erro ao carregar municípios:', erro);
          this.mensagem = 'Não foi possível carregar os municípios.';
          this.carregandoCidades = false;
        },
      });
  }

  carregarBairrosFortaleza(bairrosSelecionadosIds: number[] = []): void {
    if (this.carregandoBairros || this.bairrosFortaleza.length > 0) {
      return;
    }

    const fortaleza = this.cidadesSelecionadas.find((cidade) =>
      this.ehFortaleza(cidade),
    );

    if (!fortaleza) {
      return;
    }

    this.carregandoBairros = true;
    const poloId = this.poloEmEdicao?.id;
    const queryPolo = poloId ? `&poloId=${poloId}` : '';

    this.cadastroService
      .getBairros(`pegarbairros?cidadeId=${fortaleza.id}${queryPolo}`)
      .subscribe({
        next: (bairros: BairroOption[]) => {
          this.bairrosFortaleza = bairros;
          this.bairrosSelecionados = bairros.filter((bairro) =>
            bairrosSelecionadosIds.includes(bairro.id),
          );
          this.carregandoBairros = false;
        },
        error: (erro) => {
          console.error('Erro ao carregar bairros:', erro);
          this.mensagem = 'Não foi possível carregar os bairros de Fortaleza.';
          this.carregandoBairros = false;
        },
      });
  }

  toggleCidade(cidade: CidadeOption): void {
    const index = this.cidadesSelecionadas.findIndex(
      (selecionada) => selecionada.id === cidade.id,
    );

    if (index >= 0) {
      this.cidadesSelecionadas.splice(index, 1);
    } else {
      this.cidadesSelecionadas.push(cidade);
    }

    this.erroCidades = this.cidadesSelecionadas.length === 0;
    this.verificarFortaleza();
  }

  verificarFortaleza(): void {
    this.fortalezaSelecionada = this.cidadesSelecionadas.some((cidade) =>
      this.ehFortaleza(cidade),
    );

    if (this.fortalezaSelecionada) {
      this.carregarBairrosFortaleza();
    } else {
      this.bairrosFortaleza = [];
      this.bairrosSelecionados = [];
      this.erroBairros = false;
    }
  }

  toggleBairro(bairro: BairroOption): void {
    const index = this.bairrosSelecionados.findIndex(
      (selecionado) => selecionado.id === bairro.id,
    );

    if (index >= 0) {
      this.bairrosSelecionados.splice(index, 1);
    } else {
      this.bairrosSelecionados.push(bairro);
    }

    this.erroBairros = this.bairrosSelecionados.length === 0;
  }

  cidadeSelecionada(id: number): boolean {
    return this.cidadesSelecionadas.some((cidade) => cidade.id === id);
  }

  bairroSelecionado(id: number): boolean {
    return this.bairrosSelecionados.some((bairro) => bairro.id === id);
  }

  salvarEdicao(): void {
    this.mensagem = '';

    if (!this.poloEmEdicao) {
      return;
    }

    if (this.poloForm.invalid) {
      this.poloForm.markAllAsTouched();
      return;
    }

    if (this.cidadesSelecionadas.length === 0) {
      this.erroCidades = true;
      this.mensagem = 'Selecione pelo menos um município.';
      return;
    }

    if (this.fortalezaSelecionada && this.bairrosSelecionados.length === 0) {
      this.erroBairros = true;
      this.mensagem = 'Selecione pelo menos um bairro para Fortaleza.';
      return;
    }

    const dados: Polo = {
      nome_polo: this.poloForm.value.nome_polo,
      cidades: this.cidadesSelecionadas.map((cidade) => cidade.id),
      bairros: this.bairrosSelecionados.map((bairro) => bairro.id),
    };

    this.salvando = true;
    this.cadastroPoloService
      .atualizarPolo(this.poloEmEdicao.id, dados)
      .subscribe({
        next: (resposta) => {
          this.salvando = false;
          this.cancelarEdicao();
          this.mensagem = resposta.message || 'Polo atualizado com sucesso.';
          this.carregarPolos();
        },
        error: (erro) => {
          console.error('Erro ao atualizar polo:', erro);
          this.salvando = false;
          this.mensagem =
            erro.error?.message ||
            erro.error?.mensagem ||
            'Não foi possível atualizar o polo.';
        },
      });
  }

  cancelarEdicao(): void {
    this.poloEmEdicao = null;
    this.poloForm.reset();
    this.city_list = [];
    this.bairrosFortaleza = [];
    this.cidadesSelecionadas = [];
    this.bairrosSelecionados = [];
    this.fortalezaSelecionada = false;
    this.erroCidades = false;
    this.erroBairros = false;
  }

  municipiosDoPolo(polo: PoloComAssociacoes): string {
    const municipios = new Set(
      polo.ass_polo_cidade.map((cidade) => cidade.nome_municipio),
    );
    polo.ass_polo_bairro.forEach((bairro) => {
      const cidade = bairro.ass_bairro_cidade?.nome_municipio;
      if (cidade) {
        municipios.add(cidade);
      }
    });
    return [...municipios].join(', ') || 'Nenhum município associado';
  }

  bairrosDoPolo(polo: PoloComAssociacoes): string {
    return (
      polo.ass_polo_bairro.map((bairro) => bairro.nome_bairro).join(', ') ||
      '—'
    );
  }

  private ehFortaleza(cidade: CidadeOption): boolean {
    return cidade.nome_municipio?.trim().toLowerCase() === 'fortaleza';
  }
}
