import { useRef, useState } from "react";

interface UploadAreaProps {
  onFilesSelected: (files: File[]) => void;
  disabled?: boolean;
}

const ACCEPTED_EXTENSIONS = [".pdf", ".docx"];

function isAccepted(file: File): boolean {
  const nome = file.name.toLowerCase();
  return ACCEPTED_EXTENSIONS.some((ext) => nome.endsWith(ext));
}

export function UploadArea({ onFilesSelected, disabled }: UploadAreaProps) {
  const inputRef = useRef<HTMLInputElement>(null);
  const [arrastando, setArrastando] = useState(false);

  function handleFiles(fileList: FileList | null) {
    if (!fileList) return;
    const arquivos = Array.from(fileList).filter(isAccepted);
    if (arquivos.length > 0) {
      onFilesSelected(arquivos);
    }
  }

  return (
    <div
      className={`upload-area${arrastando ? " upload-area--ativo" : ""}${disabled ? " upload-area--desabilitado" : ""}`}
      onClick={() => !disabled && inputRef.current?.click()}
      onDragOver={(e) => {
        e.preventDefault();
        if (!disabled) setArrastando(true);
      }}
      onDragLeave={() => setArrastando(false)}
      onDrop={(e) => {
        e.preventDefault();
        setArrastando(false);
        if (!disabled) handleFiles(e.dataTransfer.files);
      }}
      role="button"
      tabIndex={0}
      onKeyDown={(e) => {
        if ((e.key === "Enter" || e.key === " ") && !disabled) inputRef.current?.click();
      }}
    >
      <input
        ref={inputRef}
        type="file"
        accept=".pdf,.docx,application/pdf,application/vnd.openxmlformats-officedocument.wordprocessingml.document"
        multiple
        hidden
        disabled={disabled}
        onChange={(e) => {
          handleFiles(e.target.files);
          e.target.value = "";
        }}
      />
      <div className="upload-area__icon" aria-hidden="true">
        ⬆
      </div>
      <p className="upload-area__title">Arraste contratos aqui ou clique para selecionar</p>
      <p className="upload-area__subtitle">PDF ou DOCX · um ou vários arquivos por vez</p>
    </div>
  );
}
