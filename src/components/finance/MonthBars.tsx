import { Link } from "react-router-dom";
import { eur, mesCurto, mesLongo } from "@/finance/format";

export interface BarSeries {
  label: string;
  tone: string;
}

/** Two bars per month (e.g. despesa vs receita), each month links to its detail page. */
export function MonthBars({
  items,
  series,
  linkBase,
}: {
  items: { k: string; a: number; b: number }[];
  series: [BarSeries, BarSeries];
  linkBase: string;
}) {
  const max = Math.max(1, ...items.flatMap((m) => [m.a, m.b]));
  return (
    <div className="flex h-44 items-end gap-1.5 md:gap-3">
      {items.map((m) => (
        <Link
          key={m.k}
          to={`${linkBase}/${m.k}`}
          className="group flex flex-1 flex-col items-center gap-1"
          title={`${mesLongo(m.k)}\n${series[0].label} ${eur(m.a)}\n${series[1].label} ${eur(m.b)}`}
        >
          <div className="flex h-36 w-full items-end justify-center gap-[2px]">
            <div className="w-1/2 max-w-4 rounded-t" style={{ height: `${(m.a / max) * 100}%`, background: series[0].tone }} />
            <div className="w-1/2 max-w-4 rounded-t" style={{ height: `${(m.b / max) * 100}%`, background: series[1].tone }} />
          </div>
          <span className="text-[10px] capitalize text-[var(--color-text-muted)] group-hover:text-[var(--color-text)]">{mesCurto(m.k)}</span>
        </Link>
      ))}
    </div>
  );
}
