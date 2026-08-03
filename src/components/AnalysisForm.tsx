import { UploadArea } from "./UploadArea";

export interface CamposOpcionaisForm {
  dataProtocoloHabilitacao: string;
  regimeTributacao: string;
  fichaImobilizado: File | null;
}

interface AnalysisFormProps {
  apiKey: string;
  onApiKeyChange: (value: string) => void;
  campos: CamposOpcionaisForm;
  onCamposChange: (campos: CamposOpcionaisForm) => void;
  arquivosSelecionados: File[];
  onFilesSelected: (files: File[]) => void;
  onRemoverArquivo: (index: number) => void;
  onIniciarAnalise: () => void;
  processando: boolean;
}

const REGIMES_TRIBUTACAO = [
  "Lucro real",
  "Lucro presumido",
  "Simples Nacional",
  "Não informado",
];

export function AnalysisForm({
  apiKey,
  onApiKeyChange,
  campos,
  onCamposChange,
  arquivosSelecionados,
  onFilesSelected,
  onRemoverArquivo,
  onIniciarAnalise,
  processando,
}: AnalysisFormProps) {
  return (
    <section className="panel">
      <h2 className="panel__title">Novos contratos</h2>

      <div className="field">
        <label className="field__label" htmlFor="api-key">
          Chave da API Anthropic
        </label>
        <input
          id="api-key"
          type="password"
          className="field__input"
          placeholder="sk-ant-..."
          value={apiKey}
          onChange={(e) => onApiKeyChange(e.target.value)}
          disabled={processando}
          autoComplete="off"
        />
        <p className="field__hint">
          Armazenada apenas neste navegador (localStorage). Necessária para chamar a API da Anthropic diretamente do
          cliente.
        </p>
      </div>

      <UploadArea onFilesSelected={onFilesSelected} disabled={processando} />

      {arquivosSelecionados.length > 0 && (
        <ul className="file-list">
          {arquivosSelecionados.map((file, index) => (
            <li key={`${file.name}-${index}`} className="file-list__item">
              <span className="file-list__name">{file.name}</span>
              <span className="file-list__size">{(file.size / 1024).toFixed(0)} KB</span>
              <button
                type="button"
                className="file-list__remove"
                onClick={() => onRemoverArquivo(index)}
                disabled={processando}
                aria-label={`Remover ${file.name}`}
              >
                ✕
              </button>
            </li>
          ))}
        </ul>
      )}

      <div className="field-grid">
        <div className="field">
          <label className="field__label" htmlFor="data-protocolo">
            Data do protocolo de habilitação na RFB (opcional)
          </label>
          <input
            id="data-protocolo"
            type="date"
            className="field__input"
            value={campos.dataProtocoloHabilitacao}
            onChange={(e) => onCamposChange({ ...campos, dataProtocoloHabilitacao: e.target.value })}
            disabled={processando}
          />
        </div>

        <div className="field">
          <label className="field__label" htmlFor="regime-tributacao">
            Regime de tributação da cooperativa (opcional)
          </label>
          <select
            id="regime-tributacao"
            className="field__input"
            value={campos.regimeTributacao}
            onChange={(e) => onCamposChange({ ...campos, regimeTributacao: e.target.value })}
            disabled={processando}
          >
            <option value="">Não informar</option>
            {REGIMES_TRIBUTACAO.map((regime) => (
              <option key={regime} value={regime}>
                {regime}
              </option>
            ))}
          </select>
        </div>
      </div>

      <div className="field">
        <label className="field__label" htmlFor="ficha-imobilizado">
          Ficha do ativo imobilizado vinculado ao projeto (opcional, PDF ou DOCX)
        </label>
        <input
          id="ficha-imobilizado"
          type="file"
          className="field__input"
          accept=".pdf,.docx,application/pdf,application/vnd.openxmlformats-officedocument.wordprocessingml.document"
          onChange={(e) => onCamposChange({ ...campos, fichaImobilizado: e.target.files?.[0] ?? null })}
          disabled={processando}
        />
        {campos.fichaImobilizado && (
          <p className="field__hint">Anexado: {campos.fichaImobilizado.name}</p>
        )}
      </div>

      <button
        type="button"
        className="button button--primary"
        onClick={onIniciarAnalise}
        disabled={processando || arquivosSelecionados.length === 0}
      >
        {processando ? "Analisando..." : `Analisar ${arquivosSelecionados.length || ""} contrato(s)`.trim()}
      </button>
    </section>
  );
}
