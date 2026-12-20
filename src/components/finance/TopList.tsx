import { eur } from "@/finance/format";

/** Ranked horizontal bars (largest categories). */
export function TopList({ items, tone = "var(--color-accent)" }: { items: [string, number][]; tone?: string }) {
  const max = items[0]?.[1] || 1;
  return (
    <div className="space-y-2.5">
      {items.map(([c, v]) => (
        <div key={c}>
          <div className="flex justify-between gap-2 text-sm">
            <span className="truncate">{c}</span>
            <span className="tabular-nums text-[var(--color-text-muted)]">{eur(v)}</span>
          </div>
          <div className="mt-1 h-1.5 rounded-full bg-[var(--color-surface-2)]">
            <div className="h-1.5 rounded-full" style={{ width: `${(v / max) * 100}%`, background: tone }} />
          </div>
        </div>
      ))}
    </div>
  );
}
