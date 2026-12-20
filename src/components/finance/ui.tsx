import type { ReactNode } from "react";
import { Link } from "react-router-dom";
import { Upload } from "lucide-react";
import { Card } from "@/components/ui/Card";
import { useFinanceData, type Contexto } from "@/finance/FinanceDataContext";

/** Small KPI tile used across Pessoal and Empresa. */
export function Stat({ label, value, tone, sub }: { label: string; value: string; tone?: string; sub?: string }) {
  return (
    <Card className="p-4 md:p-5">
      <div className="text-[0.7rem] uppercase tracking-wide text-[var(--color-text-muted)]">{label}</div>
      <div className="mt-1.5 text-lg font-bold tabular-nums md:text-xl" style={{ color: tone }}>
        {value}
      </div>
      {sub ? <div className="mt-0.5 text-xs text-[var(--color-text-muted)]">{sub}</div> : null}
    </Card>
  );
}

export function PageTitle({ title, sub, right }: { title: string; sub?: string; right?: ReactNode }) {
  return (
    <div className="mb-4 flex items-end justify-between gap-3">
      <div>
        <h2 className="text-lg font-semibold tracking-tight md:text-xl">{title}</h2>
        {sub ? <p className="mt-0.5 text-[13px] text-[var(--color-text-muted)]">{sub}</p> : null}
      </div>
      {right}
    </div>
  );
}

/** Guards a page: shows the import prompt when the context has no data on this device. */
export function RequireData({ contexto, children }: { contexto: Contexto; children: ReactNode }) {
  const { dataset, empresa, loading } = useFinanceData();
  if (loading) return null;
  const has = contexto === "pessoal" ? !!dataset?.meses.length : !!empresa?.meses.length;
  if (has) return <>{children}</>;
  return (
    <Card className="mx-auto max-w-md text-center">
      <Upload className="mx-auto mb-3 text-[var(--color-accent)]" size={28} />
      <h2 className="text-lg font-semibold">Sem dados {contexto === "pessoal" ? "pessoais" : "da empresa"} neste dispositivo</h2>
      <p className="mt-2 text-sm text-[var(--color-text-muted)]">
        Importa o <code>{contexto === "pessoal" ? "financas_pessoal.json" : "financas_empresa.json"}</code> do fecho do mês. Os dados ficam só neste browser.
      </p>
      <Link
        to={`/${contexto}/dados`}
        className="mt-4 inline-block rounded-xl bg-[var(--color-accent)] px-4 py-2 text-sm font-semibold text-[var(--color-bg)]"
      >
        Importar dados
      </Link>
    </Card>
  );
}

export function Legend({ items }: { items: { label: string; tone: string }[] }) {
  return (
    <div className="flex flex-wrap gap-3 text-xs text-[var(--color-text-muted)]">
      {items.map((i) => (
        <span key={i.label} className="flex items-center gap-1">
          <i className="h-2 w-2 rounded-sm" style={{ background: i.tone }} />
          {i.label}
        </span>
      ))}
    </div>
  );
}

/** Horizontal stacked bar with a caption per part (origin or nature split). */
export function SegmentBar({ parts }: { parts: { label: string; value: number; tone: string }[] }) {
  const t = parts.reduce((a, p) => a + Math.max(p.value, 0), 0) || 1;
  return (
    <div className="mt-2">
      <div className="flex h-2 overflow-hidden rounded-full bg-[var(--color-surface-2)]">
        {parts.map((p) => (
          <div key={p.label} style={{ width: `${(Math.max(p.value, 0) / t) * 100}%`, background: p.tone }} />
        ))}
      </div>
      <div className="mt-1.5 flex flex-wrap gap-x-2 text-[11px] text-[var(--color-text-muted)]">
        {parts.map((p) => (
          <span key={p.label}>
            {p.label} {Math.round(p.value)}
          </span>
        ))}
      </div>
    </div>
  );
}

export function Dots({ tones }: { tones: { tone: string; title: string }[] }) {
  return (
    <span className="flex gap-0.5">
      {tones.map((d) => (
        <i key={d.title} className="h-1.5 w-1.5 rounded-full" style={{ background: d.tone }} title={d.title} />
      ))}
    </span>
  );
}
