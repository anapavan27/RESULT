import Anthropic from "@anthropic-ai/sdk";
import { SYSTEM_PROMPT_CARTEIRA } from "./systemPromptCarteira";
import type { ClassificacaoCarteira, LinhaCanonica } from "./carteiraTypes";

const MODEL = "claude-sonnet-4-6";

function extrairJson(texto: string): ClassificacaoCarteira | null {
  const fenceMatch = texto.match(/```json\s*([\s\S]*?)```/i);
  const candidato = fenceMatch ? fenceMatch[1] : texto;
  try {
    return JSON.parse(candidato.trim());
  } catch {
    // Tenta localizar o primeiro objeto JSON solto no texto como último recurso.
    const objMatch = texto.match(/\{[\s\S]*\}/);
    if (objMatch) {
      try {
        return JSON.parse(objMatch[0]);
      } catch {
        return null;
      }
    }
    return null;
  }
}

export async function classificarLinhaCarteira(
  apiKey: string,
  linha: LinhaCanonica,
  observacoes: string,
): Promise<ClassificacaoCarteira> {
  if (!apiKey) {
    throw new Error("Informe a chave da API da Anthropic antes de iniciar a classificação.");
  }

  const client = new Anthropic({ apiKey, dangerouslyAllowBrowser: true });

  const payload = {
    ...linha,
    observacoes_adicionais: observacoes || "NÃO LOCALIZADO NO DOCUMENTO",
  };

  const response = await client.messages.create({
    model: MODEL,
    max_tokens: 2000,
    system: SYSTEM_PROMPT_CARTEIRA,
    messages: [
      {
        role: "user",
        content: `Classifique esta linha canônica de carteira:\n\n${JSON.stringify(payload, null, 2)}`,
      },
    ],
  });

  const textBlocks = response.content.filter(
    (block): block is Anthropic.Messages.TextBlock => block.type === "text",
  );
  const texto = textBlocks.map((b) => b.text).join("\n");

  const json = extrairJson(texto);
  if (!json) {
    throw new Error("Não foi possível interpretar a resposta do modelo como JSON. Resposta bruta: " + texto.slice(0, 300));
  }
  return json;
}
