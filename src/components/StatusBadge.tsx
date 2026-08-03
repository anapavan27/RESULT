import type { Status } from "../lib/types";

const LABELS: Record<Status, string> = {
  verde: "Elegível",
  amarelo: "Potencialmente elegível",
  laranja: "Controversa",
  vermelho: "Inelegível",
};

export function StatusBadge({ status }: { status: Status | undefined }) {
  if (!status) {
    return <span className="status-badge status-badge--indefinido">Não avaliado</span>;
  }
  return (
    <span className={`status-badge status-badge--${status}`}>
      <span className="status-badge__dot" aria-hidden="true" />
      {LABELS[status]}
    </span>
  );
}
