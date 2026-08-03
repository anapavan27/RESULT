import type { LinhaCarteira } from "./carteiraTypes";

const CARTEIRA_KEY = "subvencao14789.carteira";

export function carregarCarteira(): LinhaCarteira[] {
  try {
    const raw = localStorage.getItem(CARTEIRA_KEY);
    if (!raw) return [];
    const parsed = JSON.parse(raw);
    return Array.isArray(parsed) ? parsed : [];
  } catch {
    return [];
  }
}

export function salvarCarteira(linhas: LinhaCarteira[]): void {
  try {
    localStorage.setItem(CARTEIRA_KEY, JSON.stringify(linhas));
  } catch {
    // Armazenamento indisponível ou cheio — a sessão continua em memória.
  }
}

export function limparCarteira(): void {
  localStorage.removeItem(CARTEIRA_KEY);
}
