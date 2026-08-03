export type RotaConcessao = "A" | "B" | "C" | "D" | "nao_identificado";

export type NaturezaJuridicaInstituicao =
  | "autarquia"
  | "empresa_publica"
  | "sociedade_economia_mista"
  | "privada"
  | "nao_identificado";

export type SimNaoIndeterminado = "sim" | "nao" | "indeterminado";
export type ContrapartidasExpressas = "sim" | "nao" | "generica" | "indeterminado";
export type NaturezaSubvencao = "investimento" | "custeio" | "misto" | "indeterminado";
export type TipoOperacao = "implantacao" | "expansao" | "reposicao" | "indeterminado";
export type VinculoImobilizado = "sim" | "nao" | "parcial" | "indeterminado";
export type FiltroCooperativa =
  | "ato_cooperativo"
  | "ato_nao_cooperativo"
  | "misto"
  | "indeterminado";
export type RegimeAplicavel = "art30_ate_2023" | "credito_14789_2024" | "ambos";
export type Status = "verde" | "amarelo" | "laranja" | "vermelho";

export interface ContratoAnaliseJSON {
  contrato_id?: string;
  cooperativa?: string;
  instituicao?: string;
  natureza_juridica_instituicao?: NaturezaJuridicaInstituicao;
  rota_concessao?: RotaConcessao;
  ato_concessivo_identificado?: boolean;
  ato_concessivo_referencia?: string;
  ato_concessivo_data?: string | null;
  anterior_ao_investimento?: SimNaoIndeterminado;
  contrapartidas_expressas?: ContrapartidasExpressas;
  natureza_subvencao?: NaturezaSubvencao;
  tipo_operacao?: TipoOperacao;
  valor_total_concedido?: number | null;
  elemento_subvencional?: string;
  vinculo_imobilizado_demonstravel?: VinculoImobilizado;
  bens_nao_depreciaveis?: boolean;
  filtro_cooperativa?: FiltroCooperativa;
  regime_aplicavel?: RegimeAplicavel;
  status?: Status;
  riscos?: string[];
  documentos_faltantes?: string[];
  proximos_passos?: string[];
}

export type ProcessingState = "pendente" | "processando" | "concluido" | "erro";

export interface AnaliseContrato {
  id: string;
  arquivoNome: string;
  criadoEm: string;
  state: ProcessingState;
  markdown?: string;
  json?: ContratoAnaliseJSON;
  erro?: string;
  camposOpcionais: {
    dataProtocoloHabilitacao?: string;
    regimeTributacao?: string;
    fichaImobilizadoNome?: string;
  };
}
