export interface Polo {
  nome_polo: string;
  cidades: number[];
  bairros: number[];
}

export interface PoloComAssociacoes {
  id: number;
  nome_polo: string;
  ass_polo_cidade: Array<{
    id: number;
    nome_municipio: string;
  }>;
  ass_polo_bairro: Array<{
    id: number;
    nome_bairro: string;
    cidade: number;
    ass_bairro_cidade?: {
      id: number;
      nome_municipio: string;
    };
  }>;
}
