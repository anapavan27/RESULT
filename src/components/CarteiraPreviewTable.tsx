import type { LinhaCarteira } from "../lib/carteiraTypes";

const ALERTA_LABEL: Record<string, string> = {
  taxa_fora_faixa: "Taxa fora de faixa",
  duplicata: "Possível duplicata",
  vencimento_anterior: "Vencimento anterior",
};

interface CarteiraPreviewTableProps {
  linhas: LinhaCarteira[];
  onObservacaoChange: (id: string, observacao: string) => void;
  onClassificar: () => void;
  onDescartar: () => void;
  processando: boolean;
}

export function CarteiraPreviewTable({
  linhas,
  onObservacaoChange,
  onClassificar,
  onDescartar,
  processando,
}: CarteiraPreviewTableProps) {
  const totalAlertas = linhas.filter((l) => l.alertas.length > 0).length;

  return (
    <section className="panel">
      <div className="panel__header-row">
        <h2 className="panel__title">
          Pré-visualização ({linhas.length} linha{linhas.length === 1 ? "" : "s"})
        </h2>
        <div className="panel__actions">
          <button type="button" className="button button--secondary" onClick={onDescartar} disabled={processando}>
            Carregar outro CSV
          </button>
        </div>
      </div>

      {totalAlertas > 0 && (
        <p className="alert alert--aviso">
          {totalAlertas} linha(s) com alertas de validação — revise antes de classificar. Nenhuma linha é removida
          automaticamente.
        </p>
      )}

      <div className="table-wrapper">
        <table className="results-table results-table--estatico">
          <thead>
            <tr>
              <th>Arquivo</th>
              <th>Contrato</th>
              <th>Família</th>
              <th>Taxa a.a.</th>
              <th>Alertas</th>
              <th>Observações adicionais (opcional)</th>
            </tr>
          </thead>
          <tbody>
            {linhas.map((l) => (
              <tr key={l.id}>
                <td>{l.linha.arquivo || "—"}</td>
                <td>{l.linha.contrato || "—"}</td>
                <td>{l.linha.familia || "—"}</td>
                <td>{l.linha.taxa_aa || "—"}</td>
                <td>
                  {l.alertas.length === 0 ? (
                    <span className="tag tag--ok">OK</span>
                  ) : (
                    <div className="tag-stack">
                      {l.alertas.map((a, i) => (
                        <span key={i} className="tag tag--alerta" title={a.mensagem}>
                          {ALERTA_LABEL[a.tipo] ?? a.tipo}
                        </span>
                      ))}
                    </div>
                  )}
                </td>
                <td>
                  <input
                    type="text"
                    className="field__input field__input--compact"
                    placeholder="ato concessivo, contrapartidas, rateio cooperativo..."
                    value={l.observacoes}
                    onChange={(e) => onObservacaoChange(l.id, e.target.value)}
                    disabled={processando}
                  />
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      <button type="button" className="button button--primary" onClick={onClassificar} disabled={processando}>
        {processando ? "Classificando..." : `Classificar carteira (${linhas.length})`}
      </button>
    </section>
  );
}
