import type { AnaliseContrato } from "./types";

const ANALISES_KEY = "subvencao14789.analises";
const API_KEY_STORAGE_KEY = "subvencao14789.apiKey";

export function carregarAnalises(): AnaliseContrato[] {
  try {
    const raw = localStorage.getItem(ANALISES_KEY);
    if (!raw) return [];
    const parsed = JSON.parse(raw);
    return Array.isArray(parsed) ? parsed : [];
  } catch {
    return [];
  }
}

export function salvarAnalises(analises: AnaliseContrato[]): void {
  try {
    localStorage.setItem(ANALISES_KEY, JSON.stringify(analises));
  } catch {
    // Armazenamento indisponível ou cheio — a sessão continua em memória.
  }
}

export function limparAnalises(): void {
  localStorage.removeItem(ANALISES_KEY);
}

export function carregarApiKey(): string {
  try {
    return localStorage.getItem(API_KEY_STORAGE_KEY) ?? "";
  } catch {
    return "";
  }
}

export function salvarApiKey(key: string): void {
  try {
    if (key) {
      localStorage.setItem(API_KEY_STORAGE_KEY, key);
    } else {
      localStorage.removeItem(API_KEY_STORAGE_KEY);
    }
  } catch {
    // ignorar
  }
}
