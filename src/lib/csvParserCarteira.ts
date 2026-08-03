import Papa from "papaparse";
import { CAMPOS_CANONICOS, type LinhaCanonica } from "./carteiraTypes";

export interface ResultadoParseCsv {
  linhas: LinhaCanonica[];
  colunasFaltando: string[];
  avisos: string[];
}

/**
 * Interpreta o CSV canônico produzido pelo normalizador.py (Camada 1).
 * Tolerante a espaços extras no cabeçalho e a colunas fora de ordem.
 * Colunas ausentes ficam como string vazia — nunca inventa valor.
 */
export function parseCsvCarteira(csvTexto: string): ResultadoParseCsv {
  const resultado = Papa.parse<Record<string, string>>(csvTexto, {
    header: true,
    skipEmptyLines: true,
    transformHeader: (h) => h.trim(),
  });

  const colunasEncontradas = new Set(resultado.meta.fields?.map((f) => f.trim()) ?? []);
  const colunasFaltando = CAMPOS_CANONICOS.filter((c) => !colunasEncontradas.has(c));

  const avisos: string[] = [];
  if (resultado.errors.length > 0) {
    for (const e of resultado.errors.slice(0, 5)) {
      avisos.push(`Linha ${e.row != null ? e.row + 2 : "?"}: ${e.message}`);
    }
  }

  const linhas: LinhaCanonica[] = (resultado.data ?? []).map((row) => {
    const linha = {} as LinhaCanonica;
    for (const campo of CAMPOS_CANONICOS) {
      linha[campo] = (row[campo] ?? "").toString().trim();
    }
    return linha;
  });

  return { linhas, colunasFaltando, avisos };
}
