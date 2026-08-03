import type { AlertaValidacao, LinhaCanonica } from "./carteiraTypes";

const FAIXA_TAXA_MIN = 0.5;
const FAIXA_TAXA_MAX = 20;

/**
 * Interpreta números tanto no formato simples (ponto decimal, como produzido
 * por scripts/CSV, ex. "8.5") quanto no formato brasileiro (vírgula decimal,
 * eventual ponto de milhar, ex. "1.234,56"). Nunca assume um formato só —
 * fazer isso silenciosamente já causou um bug real aqui (8.5 virando 850).
 */
function paraNumero(valor: string): number | null {
  if (!valor) return null;
  const v = valor.trim();

  // Formato simples: 1234 ou 1234.56 (ponto decimal, sem separador de milhar)
  if (/^-?\d+(\.\d+)?$/.test(v)) {
    return Number(v);
  }

  const limpo = v.replace(/[^\d.,-]/g, "");
  if (!limpo) return null;

  if (limpo.includes(",")) {
    // Formato brasileiro: pontos são separador de milhar, vírgula é decimal
    const numero = Number(limpo.replace(/\./g, "").replace(",", "."));
    return Number.isFinite(numero) ? numero : null;
  }

  const numero = Number(limpo);
  return Number.isFinite(numero) ? numero : null;
}

function paraData(valor: string): Date | null {
  if (!valor) return null;
  const v = valor.trim();

  // dd/mm/aaaa ou dd-mm-aaaa
  const brMatch = v.match(/^(\d{1,2})[/-](\d{1,2})[/-](\d{4})/);
  if (brMatch) {
    const [, d, m, y] = brMatch;
    const dt = new Date(Number(y), Number(m) - 1, Number(d));
    return Number.isNaN(dt.getTime()) ? null : dt;
  }

  // aaaa-mm-dd (ISO)
  const isoMatch = v.match(/^(\d{4})-(\d{1,2})-(\d{1,2})/);
  if (isoMatch) {
    const [, y, m, d] = isoMatch;
    const dt = new Date(Number(y), Number(m) - 1, Number(d));
    return Number.isNaN(dt.getTime()) ? null : dt;
  }

  const generico = new Date(v);
  return Number.isNaN(generico.getTime()) ? null : generico;
}

function chaveDuplicata(linha: LinhaCanonica): string | null {
  const contrato = linha.contrato?.trim();
  if (!contrato) return null;
  return contrato.toLowerCase();
}

/**
 * Aplica as três validações obrigatórias descritas no prompt antes de
 * classificar: taxa fora de faixa plausível, contrato duplicado e
 * vencimento anterior à assinatura. Retorna os alertas por linha (indexados
 * pela posição no array de entrada) — nunca remove ou corrige dado sozinha,
 * apenas sinaliza para revisão humana.
 */
export function validarCarteira(linhas: LinhaCanonica[]): AlertaValidacao[][] {
  const contagem = new Map<string, number[]>();
  linhas.forEach((linha, index) => {
    const chave = chaveDuplicata(linha);
    if (!chave) return;
    const indices = contagem.get(chave) ?? [];
    indices.push(index);
    contagem.set(chave, indices);
  });

  return linhas.map((linha) => {
    const alertas: AlertaValidacao[] = [];

    const taxa = paraNumero(linha.taxa_aa);
    if (taxa != null && (taxa < FAIXA_TAXA_MIN || taxa > FAIXA_TAXA_MAX)) {
      alertas.push({
        tipo: "taxa_fora_faixa",
        mensagem: `Taxa a.a. de ${taxa}% fora da faixa plausível (${FAIXA_TAXA_MIN}%–${FAIXA_TAXA_MAX}%). Verifique o campo "campo_dias" — provável erro de escala (decimal vs. percentual).`,
      });
    }

    const chave = chaveDuplicata(linha);
    if (chave) {
      const indices = contagem.get(chave) ?? [];
      if (indices.length > 1) {
        alertas.push({
          tipo: "duplicata",
          mensagem: `Contrato "${linha.contrato}" aparece em ${indices.length} linhas (arquivos: ${indices
            .map((i) => linhas[i].arquivo)
            .join(", ")}). Confirme se são subcréditos distintos ou arquivo duplicado antes de classificar.`,
        });
      }
    }

    const dataInicial = paraData(linha.data_inicial);
    const dataFinal = paraData(linha.data_final);
    if (dataInicial && dataFinal && dataFinal < dataInicial) {
      alertas.push({
        tipo: "vencimento_anterior",
        mensagem: `Data final (${linha.data_final}) é anterior à data inicial (${linha.data_inicial}). Verifique o cronograma na planilha de origem.`,
      });
    }

    return alertas;
  });
}
