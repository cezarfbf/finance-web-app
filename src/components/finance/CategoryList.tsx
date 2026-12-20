import { useState, type ReactNode } from "react";
import { ChevronDown } from "lucide-react";
import { cn } from "@/lib/utils";
import { eur } from "@/finance/format";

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
  n: number;
  marker?: ReactNode;
  detalhes: DetailRow[];
}

/** Expandable category list (tap a category to see its operations). */
export function CategoryList({ rows }: { rows: CategoryRow[] }) {
  const [aberta, setAberta] = useState<string | null>(null);
  return (
    <ul className="divide-y divide-[var(--color-border-soft)]">
      {rows.map((c) => {
        const open = aberta === c.nome;
        const tem = c.detalhes.length > 0;
        return (
          <li key={c.nome} className="py-2">
            <button
              type="button"
              disabled={!tem}
              onClick={() => setAberta(open ? null : c.nome)}
              className="flex w-full items-center justify-between gap-2 text-left text-sm"
            >
              <span className="flex min-w-0 items-center gap-1.5">
                <ChevronDown size={14} className={cn("shrink-0 transition-transform", !tem && "opacity-0", open && "rotate-180")} />
                <span className="truncate">{c.nome}</span>
                <span className="text-xs text-[var(--color-text-muted)]">{c.n}</span>
              </span>
              <span className="flex items-center gap-2 tabular-nums">
                {c.marker}
                {eur(c.t)}
              </span>
            </button>
            {open && (
              <ul className="mt-2 space-y-1 rounded-xl bg-[var(--color-inset)] p-3 text-xs">
                {c.detalhes.map((d, i) => (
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
              </ul>
            )}
          </li>
        );
      })}
    </ul>
  );
}
