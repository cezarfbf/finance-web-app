import { useState, type ReactNode } from "react";
import { ChevronDown } from "lucide-react";
import { cn } from "@/lib/utils";
import { eur, eur0 } from "@/finance/format";

export interface DetailRow {
  data?: string;
  prefix?: string;
  label: string;
  valor: number;
  aviso?: string;
}

export interface CategoryRow {
  nome: string;
  t: number;
  /** Number of operations (omit to hide). */
  n?: number;
  /** Swatch and track colour. */
  tone: string;
  /** Share of the reference total, 0–1 (omit to hide % and track). */
  share?: number;
  /** Extra text after the name (origin mix, "fixo", alerts). */
  tags?: ReactNode;
  detalhes?: DetailRow[];
  /** Operations without detail (only the total is known). */
  restantes?: number;
  faded?: boolean;
}

/** Category rows with swatch, value, "n op · %" and a track bar; tap to see operations. */
export function CategoryList({ rows, total }: { rows: CategoryRow[]; total?: { label: string; value: number } }) {
  const [aberta, setAberta] = useState<string | null>(null);
  return (
    <ul className="divide-y divide-[var(--color-border-soft)]">
      {rows.map((c) => {
        const open = aberta === c.nome;
        const det = c.detalhes ?? [];
        const tem = det.length > 0;
        const sub = [c.n !== undefined ? `${c.n} op` : null, c.share !== undefined ? `${(c.share * 100).toFixed(0)}%` : null].filter(Boolean).join(" · ");
        return (
          <li key={c.nome} className={cn("py-2", c.faded && "opacity-60")}>
            <button
              type="button"
              disabled={!tem}
              onClick={() => setAberta(open ? null : c.nome)}
              className="flex w-full items-start justify-between gap-2 text-left text-sm"
            >
              <span className="flex min-w-0 items-start gap-2">
                <span className="mt-1.5 size-2.5 shrink-0 rounded-sm" style={{ background: c.tone }} />
                <span className="min-w-0">
                  {c.nome}
                  {c.tags ? <span className="ml-1.5 text-xs text-[var(--color-text-muted)]">{c.tags}</span> : null}
                  {tem ? <ChevronDown size={13} className={cn("ml-1 inline transition-transform", open && "rotate-180")} /> : null}
                </span>
              </span>
              <span className="shrink-0 text-right tabular-nums">
                {eur0(c.t)}
                {sub ? <span className="block text-[0.7rem] text-[var(--color-text-muted)]">{sub}</span> : null}
              </span>
            </button>
            {c.share !== undefined && (
              <div className="mt-1.5 h-1 rounded bg-[var(--color-inset)]">
                <div className="h-1 rounded" style={{ width: `${Math.min(100, c.share * 100)}%`, background: c.tone }} />
              </div>
            )}
            {open && (
              <ul className="mt-2 space-y-1 rounded-xl bg-[var(--color-inset)] p-3 text-xs">
                {det.map((d, i) => (
                  <li key={i} className="flex justify-between gap-3">
                    <span className="min-w-0">
                      <span className="text-[var(--color-text-muted)]">
                        {d.data ? `${d.data.slice(8, 10)}/${d.data.slice(5, 7)} · ` : ""}
                        {d.prefix ?? ""}
                      </span>{" "}
                      {d.label}
                      {d.aviso ? <span className="ml-1 text-[var(--kpi-iva-apurado)]">({d.aviso})</span> : null}
                    </span>
                    <span className="shrink-0 tabular-nums">{eur(d.valor)}</span>
                  </li>
                ))}
                {c.restantes ? (
                  <li className="italic text-[var(--color-text-muted)]">Restantes {c.restantes} operações sem detalhe — a app fornece só o total.</li>
                ) : null}
              </ul>
            )}
          </li>
        );
      })}
      {total && (
        <li className="flex justify-between border-t-2 border-[var(--color-border)] py-2 text-sm font-semibold">
          <span>{total.label}</span>
          <span className="tabular-nums">{eur0(total.value)}</span>
        </li>
      )}
    </ul>
  );
}
