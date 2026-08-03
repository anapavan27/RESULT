// Esquema canônico produzido pelo normalizador.py (Camada 1), lido do CSV
// carteira_normalizada.csv. Uma linha = um contrato ou subcrédito.
export interface LinhaCanonica {
  arquivo: string;
  familia: string;
  abas: string;
  aba_cronograma: string;
  titulo: string;
  contrato: string;
  taxa_bruta: string;
  campo_dias: string;
  taxa_aa: string;
  valor_total: string;
  valor_liberado: string;
  falta_liberar: string;
  n_movimentos: string;
  data_inicial: string;
  data_final: string;
  juros_acumulados: string;
  total_liberacoes: string;
  tem_col_TR: string;
}

export const CAMPOS_CANONICOS: (keyof LinhaCanonica)[] = [
  "arquivo",
  "familia",
  "abas",
  "aba_cronograma",
  "titulo",
  "contrato",
  "taxa_bruta",
  "campo_dias",
  "taxa_aa",
  "valor_total",
  "valor_liberado",
  "falta_liberar",
  "n_movimentos",
  "data_inicial",
  "data_final",
  "juros_acumulados",
  "total_liberacoes",
  "tem_col_TR",
];

export type TipoAlerta = "taxa_fora_faixa" | "duplicata" | "vencimento_anterior";

export interface AlertaValidacao {
  tipo: TipoAlerta;
  mensagem: string;
}

export interface LinhaCarteira {
  id: string;
  linha: LinhaCanonica;
  observacoes: string;
  alertas: AlertaValidacao[];
  state: "pendente" | "processando" | "concluido" | "erro";
  classificacao?: ClassificacaoCarteira;
  erro?: string;
}

export type EnteFederativo = "uniao" | "estado" | "municipio" | "nao_identificado";
export type NaturezaCarteira = "implantacao" | "expansao" | "reposicao" | "custeio" | "indeterminado";
export type RegimeCarteira = "art30_ate_2023" | "credito_14789" | "ambos";
export type SimNaoIndeterminadoCarteira = "sim" | "nao" | "indeterminado";
export type ContrapartidasCarteira = "sim" | "nao" | "generica" | "indeterminado";
export type FiltroCooperativaCarteira = "ato_cooperativo" | "nao_cooperativo" | "misto" | "indeterminado";
export type StatusCarteira = "verde" | "amarelo" | "laranja" | "vermelho";

export interface ClassificacaoCarteira {
  arquivo?: string;
  contrato?: string;
  subcredito?: string;
  projetos?: string[];
  programa?: string;
  fonte_recurso?: string;
  ente_federativo?: EnteFederativo;
  norma_a_juntar?: string;
  natureza?: NaturezaCarteira;
  regime?: RegimeCarteira;
  art4_II_anterioridade?: SimNaoIndeterminadoCarteira;
  art4_III_contrapartidas?: ContrapartidasCarteira;
  filtro_cooperativa?: FiltroCooperativaCarteira;
  status?: StatusCarteira;
  justificativa?: string;
  pendencias?: string[];
  riscos?: string[];
}
