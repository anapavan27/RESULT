import mammoth from "mammoth";

export interface PreparedDocument {
  /** Bloco "document" pronto para envio à API da Anthropic. */
  block:
    | { type: "document"; source: { type: "base64"; media_type: "application/pdf"; data: string }; title: string }
    | { type: "document"; source: { type: "text"; media_type: "text/plain"; data: string }; title: string };
}

function fileToBase64(file: File): Promise<string> {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onload = () => {
      const result = reader.result as string;
      // remove o prefixo "data:<mime>;base64,"
      const base64 = result.slice(result.indexOf(",") + 1);
      resolve(base64);
    };
    reader.onerror = () => reject(reader.error ?? new Error("Falha ao ler o arquivo."));
    reader.readAsDataURL(file);
  });
}

async function docxToText(file: File): Promise<string> {
  const arrayBuffer = await file.arrayBuffer();
  const { value } = await mammoth.extractRawText({ arrayBuffer });
  return value;
}

const PDF_TYPES = new Set(["application/pdf"]);
const DOCX_TYPES = new Set([
  "application/vnd.openxmlformats-officedocument.wordprocessingml.document",
]);

export async function prepararDocumento(file: File): Promise<PreparedDocument> {
  const isPdf = PDF_TYPES.has(file.type) || file.name.toLowerCase().endsWith(".pdf");
  const isDocx = DOCX_TYPES.has(file.type) || file.name.toLowerCase().endsWith(".docx");

  if (isPdf) {
    const data = await fileToBase64(file);
    return {
      block: {
        type: "document",
        source: { type: "base64", media_type: "application/pdf", data },
        title: file.name,
      },
    };
  }

  if (isDocx) {
    const text = await docxToText(file);
    return {
      block: {
        type: "document",
        source: { type: "text", media_type: "text/plain", data: text },
        title: file.name,
      },
    };
  }

  throw new Error(`Formato não suportado: ${file.name}. Envie PDF ou DOCX.`);
}
