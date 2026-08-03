interface ApiKeyFieldProps {
  apiKey: string;
  onApiKeyChange: (value: string) => void;
  disabled?: boolean;
}

export function ApiKeyField({ apiKey, onApiKeyChange, disabled }: ApiKeyFieldProps) {
  return (
    <section className="panel">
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
          disabled={disabled}
          autoComplete="off"
        />
        <p className="field__hint">
          Armazenada apenas neste navegador (localStorage) e usada pelas duas ferramentas abaixo. Necessária para
          chamar a API da Anthropic diretamente do cliente.
        </p>
      </div>
    </section>
  );
}
