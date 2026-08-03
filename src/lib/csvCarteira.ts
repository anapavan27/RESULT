import type { LinhaCarteira } from "./carteiraTypes";

const COLUNAS: { chave: string; extrai: (l: LinhaCarteira) => string }[] = [
  { chave: "arquivo", extrai: (l) => l.linha.arquivo },
  { chave: "contrato", extrai: (l) => l.linha.contrato },
  { chave: "familia", extrai: (l) => l.linha.familia },
  { chave: "status", extrai: (l) => l.classificacao?.status ?? "" },
  { chave: "programa", extrai: (l) => l.classificacao?.programa ?? "" },
  { chave: "fonte_recurso", extrai: (l) => l.classificacao?.fonte_recurso ?? "" },
  { chave: "ente_federativo", extrai: (l) => l.classificacao?.ente_federativo ?? "" },
  { chave: "norma_a_juntar", extrai: (l) => l.classificacao?.norma_a_juntar ?? "" },
  { chave: "natureza", extrai: (l) => l.classificacao?.natureza ?? "" },
  { chave: "regime", extrai: (l) => l.classificacao?.regime ?? "" },
  { chave: "art4_II_anterioridade", extrai: (l) => l.classificacao?.art4_II_anterioridade ?? "" },
  { chave: "art4_III_contrapartidas", extrai: (l) => l.classificacao?.art4_III_contrapartidas ?? "" },
  { chave: "filtro_cooperativa", extrai: (l) => l.classificacao?.filtro_cooperativa ?? "" },
  { chave: "justificativa", extrai: (l) => l.classificacao?.justificativa ?? "" },
  { chave: "pendencias", extrai: (l) => (l.classificacao?.pendencias ?? []).join(" | ") },
  { chave: "riscos", extrai: (l) => (l.classificacao?.riscos ?? []).join(" | ") },
  { chave: "alertas_validacao", extrai: (l) => l.alertas.map((a) => a.mensagem).join(" | ") },
  { chave: "taxa_aa", extrai: (l) => l.linha.taxa_aa },
  { chave: "valor_total", extrai: (l) => l.linha.valor_total },
  { chave: "valor_liberado", extrai: (l) => l.linha.valor_liberado },
  { chave: "data_inicial", extrai: (l) => l.linha.data_inicial },
  { chave: "data_final", extrai: (l) => l.linha.data_final },
  { chave: "observacoes_informadas", extrai: (l) => l.observacoes },
];

function escapeCsvField(value: string): string {
  if (/[",\n;]/.test(value)) {
    return `"${value.replace(/"/g, '""')}"`;
  }
  return value;
}

export function exportarCsvCarteira(linhas: LinhaCarteira[]): void {
  const conteudo = [
    COLUNAS.map((c) => escapeCsvField(c.chave)).join(","),
    ...linhas.map((l) => COLUNAS.map((c) => escapeCsvField(c.extrai(l))).join(",")),
  ];
  const csv = "﻿" + conteudo.join("\r\n");
  const blob = new Blob([csv], { type: "text/csv;charset=utf-8;" });
  const url = URL.createObjectURL(blob);
  const link = document.createElement("a");
  link.href = url;
  link.download = `carteira-classificada-lei-14789-${new Date().toISOString().slice(0, 10)}.csv`;
  document.body.appendChild(link);
  link.click();
  document.body.removeChild(link);
  URL.revokeObjectURL(url);
}
