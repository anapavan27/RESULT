import { useEffect, useRef, useState } from "react";
import type { LinhaCarteira } from "../lib/carteiraTypes";
import { StatusBadge } from "./StatusBadge";

export function CarteiraResultCard({ item }: { item: LinhaCarteira }) {
  const [aberto, setAberto] = useState(item.state === "erro");
  const estadoAnterior = useRef(item.state);

  useEffect(() => {
    if (item.state === "erro" && estadoAnterior.current !== "erro") {
      setAberto(true);
    }
    estadoAnterior.current = item.state;
  }, [item.state]);

  const c = item.classificacao;

  return (
    <div className="result-card">
      <button type="button" className="result-card__header" onClick={() => setAberto((v) => !v)}>
        <span className="result-card__nome">
          {item.linha.contrato || item.linha.arquivo} {c?.subcredito ? `— ${c.subcredito}` : ""}
        </span>
        <span className="result-card__meta">
          {item.state === "processando" && <span className="spinner" aria-label="Processando" />}
          {item.state === "pendente" && <span className="tag tag--pendente">Na fila</span>}
          {item.state === "erro" && <span className="tag tag--erro">Erro</span>}
          {item.state === "concluido" && <StatusBadge status={c?.status} />}
          <span className="result-card__toggle">{aberto ? "▲" : "▼"}</span>
        </span>
      </button>

      {aberto && (
        <div className="result-card__body">
          {item.alertas.length > 0 && (
            <ul className="alert-list">
              {item.alertas.map((a, i) => (
                <li key={i} className="alert alert--aviso">
                  {a.mensagem}
                </li>
              ))}
            </ul>
          )}

          {item.state === "erro" && <p className="alert alert--erro">{item.erro}</p>}

          {c && (
            <dl className="detail-grid">
              <dt>Programa</dt>
              <dd>{c.programa || "—"}</dd>
              <dt>Fonte do recurso</dt>
              <dd>{c.fonte_recurso || "—"}</dd>
              <dt>Ente federativo</dt>
              <dd>{c.ente_federativo ?? "—"}</dd>
              <dt>Norma a juntar</dt>
              <dd>{c.norma_a_juntar || "—"}</dd>
              <dt>Natureza</dt>
              <dd>{c.natureza ?? "—"}</dd>
              <dt>Regime</dt>
              <dd>{c.regime ?? "—"}</dd>
              <dt>Art. 4º, II — anterioridade</dt>
              <dd>{c.art4_II_anterioridade ?? "—"}</dd>
              <dt>Art. 4º, III — contrapartidas</dt>
              <dd>{c.art4_III_contrapartidas ?? "—"}</dd>
              <dt>Filtro cooperativa</dt>
              <dd>{c.filtro_cooperativa ?? "—"}</dd>
            </dl>
          )}

          {c?.justificativa && (
            <div className="text-block">
              <h4>Justificativa</h4>
              <p>{c.justificativa}</p>
            </div>
          )}

          {c?.pendencias && c.pendencias.length > 0 && (
            <div className="text-block">
              <h4>Pendências</h4>
              <ul>
                {c.pendencias.map((p, i) => (
                  <li key={i}>{p}</li>
                ))}
              </ul>
            </div>
          )}

          {c?.riscos && c.riscos.length > 0 && (
            <div className="text-block">
              <h4>Riscos</h4>
              <ul>
                {c.riscos.map((r, i) => (
                  <li key={i}>{r}</li>
                ))}
              </ul>
            </div>
          )}

          <details className="json-details">
            <summary>Linha canônica + classificação (JSON)</summary>
            <pre>{JSON.stringify({ linha: item.linha, observacoes: item.observacoes, classificacao: c }, null, 2)}</pre>
          </details>
        </div>
      )}
    </div>
  );
}
