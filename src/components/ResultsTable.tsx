import { useMemo, useState } from "react";
import type { AnaliseContrato, NaturezaSubvencao, RotaConcessao, Status } from "../lib/types";
import { StatusBadge } from "./StatusBadge";

type SortKey = "arquivo" | "status" | "cooperativa" | "rota" | "natureza";
type SortDir = "asc" | "desc";

const STATUS_ORDEM: Record<Status, number> = { verde: 0, amarelo: 1, laranja: 2, vermelho: 3 };

interface ResultsTableProps {
  analises: AnaliseContrato[];
  onSelecionar: (id: string) => void;
}

export function ResultsTable({ analises, onSelecionar }: ResultsTableProps) {
  const [filtroStatus, setFiltroStatus] = useState<Status | "">("");
  const [filtroRota, setFiltroRota] = useState<RotaConcessao | "">("");
  const [filtroNatureza, setFiltroNatureza] = useState<NaturezaSubvencao | "">("");
  const [sortKey, setSortKey] = useState<SortKey>("status");
  const [sortDir, setSortDir] = useState<SortDir>("asc");

  const concluidas = useMemo(() => analises.filter((a) => a.state === "concluido"), [analises]);

  const filtradas = useMemo(() => {
    return concluidas.filter((a) => {
      if (filtroStatus && a.json?.status !== filtroStatus) return false;
      if (filtroRota && a.json?.rota_concessao !== filtroRota) return false;
      if (filtroNatureza && a.json?.natureza_subvencao !== filtroNatureza) return false;
      return true;
    });
  }, [concluidas, filtroStatus, filtroRota, filtroNatureza]);

  const ordenadas = useMemo(() => {
    const copia = [...filtradas];
    copia.sort((a, b) => {
      let cmp = 0;
      switch (sortKey) {
        case "arquivo":
          cmp = a.arquivoNome.localeCompare(b.arquivoNome);
          break;
        case "cooperativa":
          cmp = (a.json?.cooperativa ?? "").localeCompare(b.json?.cooperativa ?? "");
          break;
        case "rota":
          cmp = (a.json?.rota_concessao ?? "").localeCompare(b.json?.rota_concessao ?? "");
          break;
        case "natureza":
          cmp = (a.json?.natureza_subvencao ?? "").localeCompare(b.json?.natureza_subvencao ?? "");
          break;
        case "status":
        default:
          cmp =
            (a.json?.status ? STATUS_ORDEM[a.json.status] : 99) -
            (b.json?.status ? STATUS_ORDEM[b.json.status] : 99);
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
      <h2 className="panel__title">Painel consolidado ({filtradas.length} de {concluidas.length})</h2>

      <div className="filters">
        <div className="field">
          <label className="field__label" htmlFor="filtro-status">
            Status
          </label>
          <select
            id="filtro-status"
            className="field__input"
            value={filtroStatus}
            onChange={(e) => setFiltroStatus(e.target.value as Status | "")}
          >
            <option value="">Todos</option>
            <option value="verde">Verde — elegível</option>
            <option value="amarelo">Amarelo — potencialmente elegível</option>
            <option value="laranja">Laranja — controversa</option>
            <option value="vermelho">Vermelho — inelegível</option>
          </select>
        </div>

        <div className="field">
          <label className="field__label" htmlFor="filtro-rota">
            Rota de concessão
          </label>
          <select
            id="filtro-rota"
            className="field__input"
            value={filtroRota}
            onChange={(e) => setFiltroRota(e.target.value as RotaConcessao | "")}
          >
            <option value="">Todas</option>
            <option value="A">Rota A — ato direto do ente</option>
            <option value="B">Rota B — fundo constitucional / FAT</option>
            <option value="C">Rota C — programa operado por agência/banco</option>
            <option value="D">Rota D — recursos próprios do banco</option>
            <option value="nao_identificado">Não identificado</option>
          </select>
        </div>

        <div className="field">
          <label className="field__label" htmlFor="filtro-natureza">
            Natureza da subvenção
          </label>
          <select
            id="filtro-natureza"
            className="field__input"
            value={filtroNatureza}
            onChange={(e) => setFiltroNatureza(e.target.value as NaturezaSubvencao | "")}
          >
            <option value="">Todas</option>
            <option value="investimento">Investimento</option>
            <option value="custeio">Custeio</option>
            <option value="misto">Misto</option>
            <option value="indeterminado">Indeterminado</option>
          </select>
        </div>
      </div>

      <div className="table-wrapper">
        <table className="results-table">
          <thead>
            <tr>
              <th onClick={() => alternarOrdenacao("arquivo")}>Contrato {sortKey === "arquivo" && (sortDir === "asc" ? "▲" : "▼")}</th>
              <th onClick={() => alternarOrdenacao("cooperativa")}>Cooperativa {sortKey === "cooperativa" && (sortDir === "asc" ? "▲" : "▼")}</th>
              <th onClick={() => alternarOrdenacao("status")}>Status {sortKey === "status" && (sortDir === "asc" ? "▲" : "▼")}</th>
              <th onClick={() => alternarOrdenacao("rota")}>Rota {sortKey === "rota" && (sortDir === "asc" ? "▲" : "▼")}</th>
              <th onClick={() => alternarOrdenacao("natureza")}>Natureza {sortKey === "natureza" && (sortDir === "asc" ? "▲" : "▼")}</th>
            </tr>
          </thead>
          <tbody>
            {ordenadas.map((a) => (
              <tr key={a.id} onClick={() => onSelecionar(a.id)} className="results-table__row">
                <td>{a.arquivoNome}</td>
                <td>{a.json?.cooperativa || "—"}</td>
                <td>
                  <StatusBadge status={a.json?.status} />
                </td>
                <td>{a.json?.rota_concessao ?? "—"}</td>
                <td>{a.json?.natureza_subvencao ?? "—"}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </section>
  );
}
