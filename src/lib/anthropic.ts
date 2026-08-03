import Anthropic from "@anthropic-ai/sdk";
import { SYSTEM_PROMPT } from "./systemPrompt";
import { prepararDocumento } from "./files";
import { parseAnaliseResponse, type ParsedResponse } from "./parseResponse";

const MODEL = "claude-sonnet-4-6";

export interface CamposOpcionaisAnalise {
  dataProtocoloHabilitacao?: string;
  regimeTributacao?: string;
  fichaImobilizado?: File | null;
}

export async function analisarContrato(
  apiKey: string,
  contrato: File,
  campos: CamposOpcionaisAnalise,
): Promise<ParsedResponse> {
  if (!apiKey) {
    throw new Error("Informe a chave da API da Anthropic antes de iniciar a análise.");
  }

  const client = new Anthropic({ apiKey, dangerouslyAllowBrowser: true });

  const contratoDoc = await prepararDocumento(contrato);
  const content: Anthropic.Messages.ContentBlockParam[] = [contratoDoc.block];

  if (campos.fichaImobilizado) {
    const fichaDoc = await prepararDocumento(campos.fichaImobilizado);
    content.push(fichaDoc.block);
  }

  const contexto: string[] = [];
  if (campos.dataProtocoloHabilitacao) {
    contexto.push(`Data do protocolo do pedido de habilitação na RFB: ${campos.dataProtocoloHabilitacao}`);
  }
  if (campos.regimeTributacao) {
    contexto.push(`Regime de tributação da cooperativa informado pelo usuário: ${campos.regimeTributacao}`);
  }
  contexto.push(
    campos.fichaImobilizado
      ? "A ficha do ativo imobilizado foi anexada como documento adicional acima."
      : "Ficha do ativo imobilizado: NÃO LOCALIZADO NO DOCUMENTO (não fornecida).",
  );

  content.push({
    type: "text",
    text:
      `Analise o contrato anexado (${contrato.name}) segundo o roteiro de oito blocos.\n\n` +
      `Informações adicionais fornecidas pelo usuário:\n- ${contexto.join("\n- ")}\n\n` +
      "Responda com a FICHA em markdown seguida do bloco ```json``` conforme o esquema definido.",
  });

  const response = await client.messages.create({
    model: MODEL,
    max_tokens: 8000,
    system: SYSTEM_PROMPT,
    messages: [{ role: "user", content }],
  });

  const textBlocks = response.content.filter(
    (block): block is Anthropic.Messages.TextBlock => block.type === "text",
  );
  const texto = textBlocks.map((b) => b.text).join("\n");

  return parseAnaliseResponse(texto);
}
