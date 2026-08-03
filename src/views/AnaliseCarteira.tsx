import { useEffect, useState } from "react";
import { CarteiraPreviewTable } from "../components/CarteiraPreviewTable";
import { CarteiraResultCard } from "../components/CarteiraResultCard";
import { CarteiraResultsTable } from "../components/CarteiraResultsTable";
import { CarteiraUploadForm } from "../components/CarteiraUploadForm";
import { classificarLinhaCarteira } from "../lib/anthropicCarteira";
import type { LinhaCarteira } from "../lib/carteiraTypes";
import { exportarCsvCarteira } from "../lib/csvCarteira";
import { parseCsvCarteira } from "../lib/csvParserCarteira";
import { carregarCarteira, limparCarteira, salvarCarteira } from "../lib/storageCarteira";
import { validarCarteira } from "../lib/validacoesCarteira";

function gerarId(): string {
  if (typeof crypto !== "undefined" && "randomUUID" in crypto) {
    return crypto.randomUUID();
  }
  return `id-${Date.now()}-${Math.random().toString(16).slice(2)}`;
}

export function AnaliseCarteira({ apiKey }: { apiKey: string }) {
  const [linhas, setLinhas] = useState<LinhaCarteira[]>(() => carregarCarteira());
  const [iniciouClassificacao, setIniciouClassificacao] = useState(() =>
    carregarCarteira().some((l) => l.state !== "pendente"),
  );
  const [processando, setProcessando] = useState(false);
  const [avisoCarga, setAvisoCarga] = useState<string | null>(null);

  useEffect(() => {
    salvarCarteira(linhas);
  }, [linhas]);

  function handleCarregarCsv(texto: string) {
    if (linhas.length > 0 && !confirm("Isso substitui a carteira carregada atualmente. Confirmar?")) {
      return;
    }
    const { linhas: canonicas, colunasFaltando, avisos } = parseCsvCarteira(texto);
    if (canonicas.length === 0) {
      setAvisoCarga("Nenhuma linha encontrada no CSV. Confira o arquivo e tente novamente.");
      return;
    }

    const alertasPorLinha = validarCarteira(canonicas);
    const novasLinhas: LinhaCarteira[] = canonicas.map((linha, index) => ({
      id: gerarId(),
      linha,
      observacoes: "",
      alertas: alertasPorLinha[index],
      state: "pendente",
    }));

    let mensagem: string | null = null;
    if (colunasFaltando.length > 0) {
      mensagem = `Colunas ausentes no CSV (ficarão em branco): ${colunasFaltando.join(", ")}.`;
    }
    if (avisos.length > 0) {
      mensagem = `${mensagem ? mensagem + " " : ""}Avisos de leitura: ${avisos.join(" | ")}`;
    }
    setAvisoCarga(mensagem);

    setLinhas(novasLinhas);
    setIniciouClassificacao(false);
  }

  function handleObservacaoChange(id: string, observacao: string) {
    setLinhas((atuais) => atuais.map((l) => (l.id === id ? { ...l, observacoes: observacao } : l)));
  }

  async function handleClassificar() {
    setIniciouClassificacao(true);
    setProcessando(true);

    for (const item of linhas) {
      setLinhas((atuais) => atuais.map((l) => (l.id === item.id ? { ...l, state: "processando" } : l)));
      try {
        const classificacao = await classificarLinhaCarteira(apiKey, item.linha, item.observacoes);
        setLinhas((atuais) =>
          atuais.map((l) => (l.id === item.id ? { ...l, state: "concluido", classificacao } : l)),
        );
      } catch (err) {
        const mensagem = err instanceof Error ? err.message : "Falha desconhecida ao classificar a linha.";
        setLinhas((atuais) => atuais.map((l) => (l.id === item.id ? { ...l, state: "erro", erro: mensagem } : l)));
      }
    }

    setProcessando(false);
  }

  function handleDescartar() {
    if (linhas.length > 0 && !confirm("Descartar a carteira carregada?")) return;
    setLinhas([]);
    setIniciouClassificacao(false);
    setAvisoCarga(null);
  }

  function handleLimparDados() {
    if (!confirm("Isso apaga toda a carteira e classificações salvas neste navegador. Confirmar?")) return;
    limparCarteira();
    setLinhas([]);
    setIniciouClassificacao(false);
  }

  function handleSelecionarNaTabela(id: string) {
    const el = document.getElementById(`carteira-${id}`);
    el?.scrollIntoView({ behavior: "smooth", block: "center" });
  }

  const concluidasCount = linhas.filter((l) => l.state === "concluido").length;

  return (
    <>
      <p className="app-header__subtitle">
        Classificação em lote por contrato/subcrédito (Camada 2 do prompt de carteira), a partir do CSV canônico
        gerado pela Camada 1 (<code>normalizador.py</code>).
      </p>

      {linhas.length === 0 && <CarteiraUploadForm onCarregarCsv={handleCarregarCsv} disabled={processando} />}

      {avisoCarga && <p className="alert alert--aviso">{avisoCarga}</p>}

      {linhas.length > 0 && !iniciouClassificacao && (
        <CarteiraPreviewTable
          linhas={linhas}
          onObservacaoChange={handleObservacaoChange}
          onClassificar={handleClassificar}
          onDescartar={handleDescartar}
          processando={processando}
        />
      )}

      {iniciouClassificacao && (
        <section className="panel">
          <div className="panel__header-row">
            <h2 className="panel__title">Classificações ({linhas.length})</h2>
            <div className="panel__actions">
              <button
                type="button"
                className="button button--secondary"
                onClick={() => exportarCsvCarteira(linhas.filter((l) => l.state === "concluido"))}
                disabled={concluidasCount === 0}
              >
                Exportar CSV
              </button>
              <button type="button" className="button button--danger" onClick={handleLimparDados} disabled={processando}>
                Limpar dados
              </button>
            </div>
          </div>

          <div className="result-list">
            {linhas.map((l) => (
              <div id={`carteira-${l.id}`} key={l.id}>
                <CarteiraResultCard item={l} />
              </div>
            ))}
          </div>
        </section>
      )}

      <CarteiraResultsTable linhas={linhas} onSelecionar={handleSelecionarNaTabela} />
    </>
  );
}
