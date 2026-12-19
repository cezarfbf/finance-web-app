import { Link } from "react-router-dom";
import { Upload } from "lucide-react";
import { Card } from "@/components/ui/Card";
import { usePersonalData } from "@/personal/PersonalDataContext";
import type { ReactNode } from "react";

/** Guards personal pages: shows loading / import prompt when there is no data. */
export function RequireDataset({ children }: { children: ReactNode }) {
  const { dataset, loading } = usePersonalData();
  if (loading) return null;
  if (!dataset?.meses.length) {
    return (
      <Card className="mx-auto max-w-md text-center">
        <Upload className="mx-auto mb-3 text-[var(--color-accent)]" size={28} />
        <h2 className="text-lg font-semibold">Sem dados neste dispositivo</h2>
        <p className="mt-2 text-sm text-[var(--color-text-muted)]">
          Importa o <code>dados_dashboard.json</code> do pipeline. Os dados ficam só neste browser.
        </p>
        <Link
          to="/pessoal/dados"
          className="mt-4 inline-block rounded-xl bg-[var(--color-accent)] px-4 py-2 text-sm font-semibold text-[var(--color-bg)]"
        >
          Importar dados
        </Link>
      </Card>
    );
  }
  return <>{children}</>;
}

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
