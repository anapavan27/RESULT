import { useEffect, useRef, useState } from "react";
import "./App.css";
import { AnalysisForm, type CamposOpcionaisForm } from "./components/AnalysisForm";
import { ResultCard } from "./components/ResultCard";
import { ResultsTable } from "./components/ResultsTable";
import { analisarContrato } from "./lib/anthropic";
import { exportarCsv } from "./lib/csv";
import { carregarAnalises, carregarApiKey, limparAnalises, salvarAnalises, salvarApiKey } from "./lib/storage";
import type { AnaliseContrato } from "./lib/types";

function gerarId(): string {
  if (typeof crypto !== "undefined" && "randomUUID" in crypto) {
    return crypto.randomUUID();
  }
  return `id-${Date.now()}-${Math.random().toString(16).slice(2)}`;
}

const CAMPOS_INICIAIS: CamposOpcionaisForm = {
  dataProtocoloHabilitacao: "",
  regimeTributacao: "",
  fichaImobilizado: null,
};

function App() {
  const [apiKey, setApiKey] = useState<string>(() => carregarApiKey());
  const [campos, setCampos] = useState<CamposOpcionaisForm>(CAMPOS_INICIAIS);
  const [arquivosSelecionados, setArquivosSelecionados] = useState<File[]>([]);
  const [analises, setAnalises] = useState<AnaliseContrato[]>(() => carregarAnalises());
  const [processando, setProcessando] = useState(false);
  const [erroGlobal, setErroGlobal] = useState<string | null>(null);
  const resultadosRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    salvarApiKey(apiKey);
  }, [apiKey]);

  useEffect(() => {
    salvarAnalises(analises);
  }, [analises]);

  function handleFilesSelected(novos: File[]) {
    setArquivosSelecionados((atuais) => {
      const existentes = new Set(atuais.map((f) => `${f.name}-${f.size}`));
      const semDuplicatas = novos.filter((f) => !existentes.has(`${f.name}-${f.size}`));
      return [...atuais, ...semDuplicatas];
    });
  }

  function handleRemoverArquivo(index: number) {
    setArquivosSelecionados((atuais) => atuais.filter((_, i) => i !== index));
  }

  async function handleIniciarAnalise() {
    if (arquivosSelecionados.length === 0) return;
    setErroGlobal(null);
    setProcessando(true);

    const fila = arquivosSelecionados.map((arquivo) => ({
      arquivo,
      id: gerarId(),
    }));

    setAnalises((atuais) => [
      ...fila.map(({ arquivo, id }) => ({
        id,
        arquivoNome: arquivo.name,
        criadoEm: new Date().toISOString(),
        state: "pendente" as const,
        camposOpcionais: {
          dataProtocoloHabilitacao: campos.dataProtocoloHabilitacao || undefined,
          regimeTributacao: campos.regimeTributacao || undefined,
          fichaImobilizadoNome: campos.fichaImobilizado?.name,
        },
      })),
      ...atuais,
    ]);
    setArquivosSelecionados([]);

    for (const { arquivo, id } of fila) {
      setAnalises((atuais) => atuais.map((a) => (a.id === id ? { ...a, state: "processando" } : a)));
      try {
        const resultado = await analisarContrato(apiKey, arquivo, {
          dataProtocoloHabilitacao: campos.dataProtocoloHabilitacao || undefined,
          regimeTributacao: campos.regimeTributacao || undefined,
          fichaImobilizado: campos.fichaImobilizado,
        });
        setAnalises((atuais) =>
          atuais.map((a) =>
            a.id === id
              ? { ...a, state: "concluido", markdown: resultado.markdown, json: resultado.json ?? undefined }
              : a,
          ),
        );
      } catch (err) {
        const mensagem = err instanceof Error ? err.message : "Falha desconhecida ao analisar o contrato.";
        setAnalises((atuais) => atuais.map((a) => (a.id === id ? { ...a, state: "erro", erro: mensagem } : a)));
      }
    }

    setProcessando(false);
  }

  function handleLimparDados() {
    if (!confirm("Isso apaga todas as análises salvas neste navegador. Confirmar?")) return;
    limparAnalises();
    setAnalises([]);
  }

  function handleSelecionarNaTabela(id: string) {
    const el = document.getElementById(`analise-${id}`);
    el?.scrollIntoView({ behavior: "smooth", block: "center" });
  }

  const concluidasCount = analises.filter((a) => a.state === "concluido").length;

  return (
    <div className="app">
      <header className="app-header">
        <h1>Triagem de contratos — Lei 14.789/2023</h1>
        <p className="app-header__subtitle">
          Análise técnica de elegibilidade a crédito fiscal de subvenção para investimento em operações entre
          cooperativas e instituições financeiras.
        </p>
      </header>

      {erroGlobal && <p className="alert alert--erro">{erroGlobal}</p>}

      <AnalysisForm
        apiKey={apiKey}
        onApiKeyChange={setApiKey}
        campos={campos}
        onCamposChange={setCampos}
        arquivosSelecionados={arquivosSelecionados}
        onFilesSelected={handleFilesSelected}
        onRemoverArquivo={handleRemoverArquivo}
        onIniciarAnalise={handleIniciarAnalise}
        processando={processando}
      />

      {analises.length > 0 && (
        <section className="panel" ref={resultadosRef}>
          <div className="panel__header-row">
            <h2 className="panel__title">Análises ({analises.length})</h2>
            <div className="panel__actions">
              <button
                type="button"
                className="button button--secondary"
                onClick={() => exportarCsv(analises.filter((a) => a.state === "concluido"))}
                disabled={concluidasCount === 0}
              >
                Exportar CSV
              </button>
              <button type="button" className="button button--danger" onClick={handleLimparDados}>
                Limpar dados
              </button>
            </div>
          </div>

          <div className="result-list">
            {analises.map((a) => (
              <div id={`analise-${a.id}`} key={a.id}>
                <ResultCard analise={a} />
              </div>
            ))}
          </div>
        </section>
      )}

      <ResultsTable analises={analises} onSelecionar={handleSelecionarNaTabela} />

      <footer className="app-footer">
        Triagem técnica automatizada — não substitui parecer jurídico. Valide sempre com o time jurídico antes de
        decisões de crédito fiscal.
      </footer>
    </div>
  );
}

export default App;
