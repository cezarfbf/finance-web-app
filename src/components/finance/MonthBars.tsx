import { Link } from "react-router-dom";
import { cn } from "@/lib/utils";
import { eur, mesCurto, mesLongo } from "@/finance/format";

export interface BarPart {
  label: string;
  v: number;
  tone: string;
}

export interface MonthBarItem {
  k: string;
  /** Bars side by side; each bar stacks its parts bottom-up. */
  bars: BarPart[][];
  /** Shown faded (projected or not yet curated). */
  faded?: boolean;
  /** No detail page (projected months). */
  noLink?: boolean;
}

/** Bars per month; each realised month links to its detail page. */
export function MonthBars({ items, linkBase }: { items: MonthBarItem[]; linkBase: string }) {
  const max = Math.max(1, ...items.flatMap((m) => m.bars.map((b) => b.reduce((a, p) => a + p.v, 0))));
  return (
    <div className="flex h-44 items-end gap-1.5 md:gap-3">
      {items.map((m) => {
        const title = [mesLongo(m.k) + (m.faded && m.noLink ? " (previsto)" : ""), ...m.bars.flat().map((p) => `${p.label} ${eur(p.v)}`)].join("\n");
        const body = (
          <>
            <div className={cn("flex h-36 w-full items-end justify-center gap-[2px]", m.faded && "opacity-40")}>
              {m.bars.map((bar, i) => (
                <div key={i} className="flex h-full w-1/2 max-w-4 flex-col-reverse">
                  {bar.map((p, j) => (
                    <div
                      key={p.label}
                      className={cn(j === bar.length - 1 && "rounded-t")}
                      style={{ height: `${(p.v / max) * 100}%`, background: p.tone }}
                    />
                  ))}
                </div>
              ))}
            </div>
            <span className="text-[10px] capitalize text-[var(--color-text-muted)] group-hover:text-[var(--color-text)]">{mesCurto(m.k)}</span>
          </>
        );
        return m.noLink ? (
          <div key={m.k} className="flex flex-1 flex-col items-center gap-1" title={title}>
            {body}
          </div>
        ) : (
          <Link key={m.k} to={`${linkBase}/${m.k}`} className="group flex flex-1 flex-col items-center gap-1" title={title}>
            {body}
          </Link>
        );
      })}
    </div>
  );
}
