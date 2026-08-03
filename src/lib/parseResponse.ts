import type { ContratoAnaliseJSON } from "./types";

export interface ParsedResponse {
  markdown: string;
  json: ContratoAnaliseJSON | null;
}

/**
 * Extrai o bloco ```json ... ``` da resposta e separa o markdown restante.
 * Tolerante a falhas: se o JSON não puder ser interpretado, retorna json: null
 * mas preserva o markdown completo para leitura humana.
 */
export function parseAnaliseResponse(texto: string): ParsedResponse {
  const fenceRegex = /```json\s*([\s\S]*?)```/i;
  const match = texto.match(fenceRegex);

  if (!match) {
    return { markdown: texto.trim(), json: null };
  }

  const markdown = (texto.slice(0, match.index) + texto.slice((match.index ?? 0) + match[0].length)).trim();

  let json: ContratoAnaliseJSON | null = null;
  try {
    json = JSON.parse(match[1].trim());
  } catch {
    json = null;
  }

  return { markdown, json };
}
