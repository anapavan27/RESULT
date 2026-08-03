import type { AnaliseContrato } from "./types";

const COLUNAS: { chave: string; extrai: (a: AnaliseContrato) => string }[] = [
  { chave: "arquivo", extrai: (a) => a.arquivoNome },
  { chave: "status", extrai: (a) => a.json?.status ?? "" },
  { chave: "contrato_id", extrai: (a) => a.json?.contrato_id ?? "" },
  { chave: "cooperativa", extrai: (a) => a.json?.cooperativa ?? "" },
  { chave: "instituicao", extrai: (a) => a.json?.instituicao ?? "" },
  {
    chave: "natureza_juridica_instituicao",
    extrai: (a) => a.json?.natureza_juridica_instituicao ?? "",
  },
  { chave: "rota_concessao", extrai: (a) => a.json?.rota_concessao ?? "" },
  {
    chave: "ato_concessivo_identificado",
    extrai: (a) => (a.json?.ato_concessivo_identificado === undefined ? "" : String(a.json.ato_concessivo_identificado)),
  },
  { chave: "ato_concessivo_referencia", extrai: (a) => a.json?.ato_concessivo_referencia ?? "" },
  { chave: "ato_concessivo_data", extrai: (a) => a.json?.ato_concessivo_data ?? "" },
  { chave: "anterior_ao_investimento", extrai: (a) => a.json?.anterior_ao_investimento ?? "" },
  { chave: "contrapartidas_expressas", extrai: (a) => a.json?.contrapartidas_expressas ?? "" },
  { chave: "natureza_subvencao", extrai: (a) => a.json?.natureza_subvencao ?? "" },
  { chave: "tipo_operacao", extrai: (a) => a.json?.tipo_operacao ?? "" },
  {
    chave: "valor_total_concedido",
    extrai: (a) => (a.json?.valor_total_concedido == null ? "" : String(a.json.valor_total_concedido)),
  },
  { chave: "elemento_subvencional", extrai: (a) => a.json?.elemento_subvencional ?? "" },
  {
    chave: "vinculo_imobilizado_demonstravel",
    extrai: (a) => a.json?.vinculo_imobilizado_demonstravel ?? "",
  },
  {
    chave: "bens_nao_depreciaveis",
    extrai: (a) => (a.json?.bens_nao_depreciaveis === undefined ? "" : String(a.json.bens_nao_depreciaveis)),
  },
  { chave: "filtro_cooperativa", extrai: (a) => a.json?.filtro_cooperativa ?? "" },
  { chave: "regime_aplicavel", extrai: (a) => a.json?.regime_aplicavel ?? "" },
  { chave: "riscos", extrai: (a) => (a.json?.riscos ?? []).join(" | ") },
  { chave: "documentos_faltantes", extrai: (a) => (a.json?.documentos_faltantes ?? []).join(" | ") },
  { chave: "proximos_passos", extrai: (a) => (a.json?.proximos_passos ?? []).join(" | ") },
  { chave: "data_protocolo_habilitacao_informada", extrai: (a) => a.camposOpcionais.dataProtocoloHabilitacao ?? "" },
  { chave: "regime_tributacao_informado", extrai: (a) => a.camposOpcionais.regimeTributacao ?? "" },
  { chave: "criado_em", extrai: (a) => a.criadoEm },
];

function escapeCsvField(value: string): string {
  if (/[",\n;]/.test(value)) {
    return `"${value.replace(/"/g, '""')}"`;
  }
  return value;
}

export function exportarCsv(analises: AnaliseContrato[]): void {
  const linhas = [
    COLUNAS.map((c) => escapeCsvField(c.chave)).join(","),
    ...analises.map((a) => COLUNAS.map((c) => escapeCsvField(c.extrai(a))).join(",")),
  ];
  const csv = "﻿" + linhas.join("\r\n");
  const blob = new Blob([csv], { type: "text/csv;charset=utf-8;" });
  const url = URL.createObjectURL(blob);
  const link = document.createElement("a");
  link.href = url;
  link.download = `triagem-lei-14789-${new Date().toISOString().slice(0, 10)}.csv`;
  document.body.appendChild(link);
  link.click();
  document.body.removeChild(link);
  URL.revokeObjectURL(url);
}
