import { Link } from "react-router-dom";
import { AlertTriangle, CheckCircle2 } from "lucide-react";
import type { ValidationIssue } from "@/personal/types";
import type { Contexto } from "@/finance/FinanceDataContext";

export function ValidationBadge({ contexto, issues }: { contexto: Contexto; issues: ValidationIssue[] }) {
  return (
    <Link
      to={`/${contexto}/dados`}
      className="flex items-center gap-1.5 text-xs text-[var(--color-text-muted)]"
      title={issues.map((i) => `${i.mes}: ${i.detalhe}`).join("\n")}
    >
      {issues.length ? (
        <>
          <AlertTriangle size={14} className="text-[var(--kpi-iva-apurado)]" /> {issues.length} divergências
        </>
      ) : (
        <>
          <CheckCircle2 size={14} className="text-[var(--kpi-receita)]" /> validado
        </>
      )}
    </Link>
  );
}
