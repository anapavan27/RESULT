import { useRef, useState } from "react";

interface CarteiraUploadFormProps {
  onCarregarCsv: (texto: string) => void;
  disabled?: boolean;
}

export function CarteiraUploadForm({ onCarregarCsv, disabled }: CarteiraUploadFormProps) {
  const inputRef = useRef<HTMLInputElement>(null);
  const [textoColado, setTextoColado] = useState("");

  function handleArquivo(fileList: FileList | null) {
    const file = fileList?.[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = () => {
      const texto = reader.result as string;
      onCarregarCsv(texto);
    };
    reader.readAsText(file, "utf-8");
  }

  return (
    <section className="panel">
      <h2 className="panel__title">Carregar carteira normalizada</h2>
      <p className="field__hint">
        Envie o <code>carteira_normalizada.csv</code> gerado pela Camada 1 (<code>normalizador.py</code>). Esquema
        esperado: <code>arquivo, familia, abas, aba_cronograma, titulo, contrato, taxa_bruta, campo_dias, taxa_aa,
        valor_total, valor_liberado, falta_liberar, n_movimentos, data_inicial, data_final, juros_acumulados,
        total_liberacoes, tem_col_TR</code>.
      </p>

      <div className="field">
        <label className="field__label" htmlFor="carteira-csv-file">
          Arquivo CSV
        </label>
        <input
          ref={inputRef}
          id="carteira-csv-file"
          type="file"
          className="field__input"
          accept=".csv,text/csv"
          disabled={disabled}
          onChange={(e) => {
            handleArquivo(e.target.files);
            e.target.value = "";
          }}
        />
      </div>

      <div className="field">
        <label className="field__label" htmlFor="carteira-csv-texto">
          Ou cole o conteúdo do CSV aqui
        </label>
        <textarea
          id="carteira-csv-texto"
          className="field__input field__textarea"
          rows={6}
          value={textoColado}
          onChange={(e) => setTextoColado(e.target.value)}
          disabled={disabled}
          placeholder="arquivo,familia,abas,aba_cronograma,titulo,contrato,..."
        />
        <button
          type="button"
          className="button button--secondary"
          disabled={disabled || !textoColado.trim()}
          onClick={() => onCarregarCsv(textoColado)}
        >
          Carregar texto colado
        </button>
      </div>
    </section>
  );
}
