import { useMemo, useState } from "react";
import type {
  EnteFederativo,
  LinhaCarteira,
  NaturezaCarteira,
  RegimeCarteira,
  StatusCarteira,
} from "../lib/carteiraTypes";
import { StatusBadge } from "./StatusBadge";

type SortKey = "contrato" | "status" | "programa" | "ente" | "natureza";
type SortDir = "asc" | "desc";

const STATUS_ORDEM: Record<StatusCarteira, number> = { verde: 0, amarelo: 1, laranja: 2, vermelho: 3 };

interface CarteiraResultsTableProps {
  linhas: LinhaCarteira[];
  onSelecionar: (id: string) => void;
}

export function CarteiraResultsTable({ linhas, onSelecionar }: CarteiraResultsTableProps) {
  const [filtroStatus, setFiltroStatus] = useState<StatusCarteira | "">("");
  const [filtroEnte, setFiltroEnte] = useState<EnteFederativo | "">("");
  const [filtroRegime, setFiltroRegime] = useState<RegimeCarteira | "">("");
  const [filtroNatureza, setFiltroNatureza] = useState<NaturezaCarteira | "">("");
  const [sortKey, setSortKey] = useState<SortKey>("status");
  const [sortDir, setSortDir] = useState<SortDir>("asc");

  const concluidas = useMemo(() => linhas.filter((l) => l.state === "concluido"), [linhas]);

  const filtradas = useMemo(() => {
    return concluidas.filter((l) => {
      if (filtroStatus && l.classificacao?.status !== filtroStatus) return false;
      if (filtroEnte && l.classificacao?.ente_federativo !== filtroEnte) return false;
      if (filtroRegime && l.classificacao?.regime !== filtroRegime) return false;
      if (filtroNatureza && l.classificacao?.natureza !== filtroNatureza) return false;
      return true;
    });
  }, [concluidas, filtroStatus, filtroEnte, filtroRegime, filtroNatureza]);

  const ordenadas = useMemo(() => {
    const copia = [...filtradas];
    copia.sort((a, b) => {
      let cmp = 0;
      switch (sortKey) {
        case "contrato":
          cmp = (a.linha.contrato || "").localeCompare(b.linha.contrato || "");
          break;
        case "programa":
          cmp = (a.classificacao?.programa ?? "").localeCompare(b.classificacao?.programa ?? "");
          break;
        case "ente":
          cmp = (a.classificacao?.ente_federativo ?? "").localeCompare(b.classificacao?.ente_federativo ?? "");
          break;
        case "natureza":
          cmp = (a.classificacao?.natureza ?? "").localeCompare(b.classificacao?.natureza ?? "");
          break;
        case "status":
        default:
          cmp =
            (a.classificacao?.status ? STATUS_ORDEM[a.classificacao.status] : 99) -
            (b.classificacao?.status ? STATUS_ORDEM[b.classificacao.status] : 99);
          break;
      }
      return sortDir === "asc" ? cmp : -cmp;
    });
    return copia;
  }, [filtradas, sortKey, sortDir]);

  function alternarOrdenacao(chave: SortKey) {
    if (sortKey === chave) {
      setSortDir((d) => (d === "asc" ? "desc" : "asc"));
    } else {
      setSortKey(chave);
      setSortDir("asc");
    }
  }

  if (concluidas.length === 0) {
    return null;
  }

  return (
    <section className="panel">
      <h2 className="panel__title">
        Painel consolidado ({filtradas.length} de {concluidas.length})
      </h2>

      <div className="filters">
        <div className="field">
          <label className="field__label" htmlFor="carteira-filtro-status">
            Status
          </label>
          <select
            id="carteira-filtro-status"
            className="field__input"
            value={filtroStatus}
            onChange={(e) => setFiltroStatus(e.target.value as StatusCarteira | "")}
          >
            <option value="">Todos</option>
            <option value="verde">Verde — elegível</option>
            <option value="amarelo">Amarelo — potencialmente elegível</option>
            <option value="laranja">Laranja — controversa</option>
            <option value="vermelho">Vermelho — inelegível</option>
          </select>
        </div>

        <div className="field">
          <label className="field__label" htmlFor="carteira-filtro-ente">
            Ente federativo
          </label>
          <select
            id="carteira-filtro-ente"
            className="field__input"
            value={filtroEnte}
            onChange={(e) => setFiltroEnte(e.target.value as EnteFederativo | "")}
          >
            <option value="">Todos</option>
            <option value="uniao">União</option>
            <option value="estado">Estado</option>
            <option value="municipio">Município</option>
            <option value="nao_identificado">Não identificado</option>
          </select>
        </div>

        <div className="field">
          <label className="field__label" htmlFor="carteira-filtro-regime">
            Regime
          </label>
          <select
            id="carteira-filtro-regime"
            className="field__input"
            value={filtroRegime}
            onChange={(e) => setFiltroRegime(e.target.value as RegimeCarteira | "")}
          >
            <option value="">Todos</option>
            <option value="art30_ate_2023">Art. 30 (até 2023)</option>
            <option value="credito_14789">Crédito 14.789 (a partir de 2024)</option>
            <option value="ambos">Ambos</option>
          </select>
        </div>

        <div className="field">
          <label className="field__label" htmlFor="carteira-filtro-natureza">
            Natureza
          </label>
          <select
            id="carteira-filtro-natureza"
            className="field__input"
            value={filtroNatureza}
            onChange={(e) => setFiltroNatureza(e.target.value as NaturezaCarteira | "")}
          >
            <option value="">Todas</option>
            <option value="implantacao">Implantação</option>
            <option value="expansao">Expansão</option>
            <option value="reposicao">Reposição</option>
            <option value="custeio">Custeio</option>
            <option value="indeterminado">Indeterminado</option>
          </select>
        </div>
      </div>

      <div className="table-wrapper">
        <table className="results-table">
          <thead>
            <tr>
              <th onClick={() => alternarOrdenacao("contrato")}>
                Contrato {sortKey === "contrato" && (sortDir === "asc" ? "▲" : "▼")}
              </th>
              <th onClick={() => alternarOrdenacao("programa")}>
                Programa {sortKey === "programa" && (sortDir === "asc" ? "▲" : "▼")}
              </th>
              <th onClick={() => alternarOrdenacao("status")}>
                Status {sortKey === "status" && (sortDir === "asc" ? "▲" : "▼")}
              </th>
              <th onClick={() => alternarOrdenacao("ente")}>
                Ente {sortKey === "ente" && (sortDir === "asc" ? "▲" : "▼")}
              </th>
              <th onClick={() => alternarOrdenacao("natureza")}>
                Natureza {sortKey === "natureza" && (sortDir === "asc" ? "▲" : "▼")}
              </th>
            </tr>
          </thead>
          <tbody>
            {ordenadas.map((l) => (
              <tr key={l.id} onClick={() => onSelecionar(l.id)} className="results-table__row">
                <td>{l.linha.contrato || l.linha.arquivo}</td>
                <td>{l.classificacao?.programa || "—"}</td>
                <td>
                  <StatusBadge status={l.classificacao?.status} />
                </td>
                <td>{l.classificacao?.ente_federativo ?? "—"}</td>
                <td>{l.classificacao?.natureza ?? "—"}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </section>
  );
}
