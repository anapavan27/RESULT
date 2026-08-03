import { useEffect, useState } from "react";
import "./App.css";
import { ApiKeyField } from "./components/ApiKeyField";
import { carregarApiKey, salvarApiKey } from "./lib/storage";
import { AnaliseCarteira } from "./views/AnaliseCarteira";
import { AnaliseIndividual } from "./views/AnaliseIndividual";

type Aba = "individual" | "carteira";

function App() {
  const [apiKey, setApiKey] = useState<string>(() => carregarApiKey());
  const [aba, setAba] = useState<Aba>("individual");

  useEffect(() => {
    salvarApiKey(apiKey);
  }, [apiKey]);

  return (
    <div className="app">
      <header className="app-header">
        <h1>Triagem de crédito fiscal — Lei 14.789/2023</h1>
        <p className="app-header__subtitle">
          Análise técnica de elegibilidade a crédito fiscal de subvenção para investimento em operações de
          financiamento entre cooperativas e instituições financeiras.
        </p>
      </header>

      <nav className="tabs" role="tablist">
        <button
          type="button"
          role="tab"
          aria-selected={aba === "individual"}
          className={`tabs__item${aba === "individual" ? " tabs__item--ativo" : ""}`}
          onClick={() => setAba("individual")}
        >
          Contratos individuais
        </button>
        <button
          type="button"
          role="tab"
          aria-selected={aba === "carteira"}
          className={`tabs__item${aba === "carteira" ? " tabs__item--ativo" : ""}`}
          onClick={() => setAba("carteira")}
        >
          Carteira consolidada
        </button>
      </nav>

      <ApiKeyField apiKey={apiKey} onApiKeyChange={setApiKey} />

      {aba === "individual" ? <AnaliseIndividual apiKey={apiKey} /> : <AnaliseCarteira apiKey={apiKey} />}

      <footer className="app-footer">
        Triagem técnica automatizada — não substitui parecer jurídico. Valide sempre com o time jurídico antes de
        decisões de crédito fiscal.
      </footer>
    </div>
  );
}

export default App;
