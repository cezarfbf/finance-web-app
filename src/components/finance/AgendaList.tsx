import { Card, CardHeader, CardTitle } from "@/components/ui/Card";
import type { Recorrente } from "@/personal/types";

function diaEfetivo(r: Recorrente, hoje: Date) {
  const ultimo = new Date(hoje.getFullYear(), hoje.getMonth() + 1, 0).getDate();
  return r.dia === -1 ? ultimo : Math.min(r.dia, ultimo);
}

/** Recurring payments: monthly ones ordered by day (past days dimmed), others apart. */
export function AgendaList({ items }: { items: Recorrente[] }) {
  const hoje = new Date();
  const d = hoje.getDate();
  const mensais = items.filter((r) => /mensal/i.test(r.frequencia)).sort((a, b) => diaEfetivo(a, hoje) - diaEfetivo(b, hoje));
  const outros = items.filter((r) => !/mensal/i.test(r.frequencia));
  return (
    <>
      <Card className="p-4 md:p-6">
        <CardHeader>
          <CardTitle>Mensais</CardTitle>
        </CardHeader>
        <ul className="divide-y divide-[var(--color-border-soft)]">
          {mensais.map((r) => (
            <Linha key={r.pagamento} r={r} dia={diaEfetivo(r, hoje)} passou={diaEfetivo(r, hoje) < d} />
          ))}
        </ul>
      </Card>
      {outros.length > 0 && (
        <Card className="p-4 md:p-6">
          <CardHeader>
            <CardTitle>Trimestrais e anuais</CardTitle>
          </CardHeader>
          <ul className="divide-y divide-[var(--color-border-soft)]">
            {outros.map((r) => (
              <Linha key={r.pagamento} r={r} dia={r.dia} passou={false} extra={r.janela} />
            ))}
          </ul>
        </Card>
      )}
    </>
  );
}

function Linha({ r, dia, passou, extra }: { r: Recorrente; dia: number; passou: boolean; extra?: string }) {
  const manual = /manual/i.test(r.modo);
  const valor = /^\d+([.,]\d+)?$/.test(r.valor.trim()) && r.moeda === "EUR" ? `${r.valor} €` : r.valor;
  return (
    <li className={`flex items-center gap-3 py-2.5 text-sm ${passou ? "opacity-50" : ""}`} title={r.observacao}>
      <span className="w-8 shrink-0 text-center text-base font-semibold tabular-nums">{dia === -1 ? "fim" : dia}</span>
      <span className="min-w-0 flex-1">
        <span className="block truncate">{r.pagamento}</span>
        <span className="block truncate text-xs text-[var(--color-text-muted)]">{extra ?? r.meio}</span>
      </span>
      <span className="shrink-0 text-right">
        <span className="block tabular-nums">{valor}</span>
        <span className={`text-[11px] font-semibold ${manual ? "text-[var(--color-accent)]" : "text-[var(--color-text-muted)]"}`}>
          {manual ? "PAGAR" : "AUTO"}
        </span>
      </span>
    </li>
  );
}
