import { useEffect } from "react";
import { useLocation, useNavigate } from "react-router-dom";
import { cn } from "@/lib/utils";
import { caminhoNoContexto, lembrarContexto, useContexto } from "@/finance/contexto";
import type { Contexto } from "@/finance/FinanceDataContext";

const OPCOES: { id: Contexto; label: string }[] = [
  { id: "pessoal", label: "Pessoal" },
  { id: "empresa", label: "Empresa" },
];

/** Segmented control to switch between the personal and the company context. */
export function ContextSwitch() {
  const atual = useContexto();
  const { pathname } = useLocation();
  const navigate = useNavigate();
  useEffect(() => lembrarContexto(atual), [atual]);
  return (
    <div role="tablist" className="flex rounded-xl border border-[var(--color-border)] bg-[var(--color-surface)] p-0.5 text-xs font-semibold">
      {OPCOES.map((o) => (
        <button
          key={o.id}
          type="button"
          role="tab"
          aria-selected={atual === o.id}
          onClick={() => atual !== o.id && navigate(caminhoNoContexto(pathname, o.id))}
          className={cn(
            "rounded-[10px] px-3 py-1.5 transition-colors",
            atual === o.id ? "bg-[var(--color-accent)] text-[var(--color-bg)]" : "text-[var(--color-text-muted)]",
          )}
        >
          {o.label}
        </button>
      ))}
    </div>
  );
}
