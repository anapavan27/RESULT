import { useEffect, useRef, useState } from "react";
import type { AnaliseContrato } from "../lib/types";
import { StatusBadge } from "./StatusBadge";
import { MarkdownView } from "./MarkdownView";

export function ResultCard({ analise }: { analise: AnaliseContrato }) {
  const [aberto, setAberto] = useState(analise.state === "erro");
  const estadoAnterior = useRef(analise.state);

  useEffect(() => {
    if (analise.state === "erro" && estadoAnterior.current !== "erro") {
      setAberto(true);
    }
    estadoAnterior.current = analise.state;
  }, [analise.state]);

  return (
    <div className="result-card">
      <button type="button" className="result-card__header" onClick={() => setAberto((v) => !v)}>
        <span className="result-card__nome">{analise.arquivoNome}</span>
        <span className="result-card__meta">
          {analise.state === "processando" && <span className="spinner" aria-label="Processando" />}
          {analise.state === "pendente" && <span className="tag tag--pendente">Na fila</span>}
          {analise.state === "erro" && <span className="tag tag--erro">Erro</span>}
          {analise.state === "concluido" && <StatusBadge status={analise.json?.status} />}
          <span className="result-card__toggle">{aberto ? "▲" : "▼"}</span>
        </span>
      </button>

      {aberto && (
        <div className="result-card__body">
          {analise.state === "erro" && <p className="alert alert--erro">{analise.erro}</p>}
          {analise.markdown && <MarkdownView markdown={analise.markdown} />}
          {analise.json && (
            <details className="json-details">
              <summary>Bloco JSON estruturado</summary>
              <pre>{JSON.stringify(analise.json, null, 2)}</pre>
            </details>
          )}
        </div>
      )}
    </div>
  );
}
