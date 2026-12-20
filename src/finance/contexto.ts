import { useLocation } from "react-router-dom";
import type { Contexto } from "./FinanceDataContext";

const KEY = "finance.contexto";

/** Current context from the URL (/empresa/... → empresa, otherwise pessoal). */
export function useContexto(): Contexto {
  return useLocation().pathname.startsWith("/empresa") ? "empresa" : "pessoal";
}

/** Same sub-page in the other context: /pessoal/mes/2026-11 ↔ /empresa/mes/2026-11. */
export function caminhoNoContexto(pathname: string, destino: Contexto): string {
  const m = pathname.match(/^\/(pessoal|empresa)(\/.*)?$/);
  return `/${destino}${m?.[2] ?? ""}`;
}

export function lembrarContexto(c: Contexto) {
  try {
    localStorage.setItem(KEY, c);
  } catch {
    /* storage unavailable: ignore */
  }
}

export function ultimoContexto(): Contexto {
  try {
    return localStorage.getItem(KEY) === "empresa" ? "empresa" : "pessoal";
  } catch {
    return "pessoal";
  }
}
