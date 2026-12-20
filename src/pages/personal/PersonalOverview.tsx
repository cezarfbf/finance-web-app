import { useMemo } from "react";
import { Link } from "react-router-dom";
import { Card, CardHeader, CardTitle } from "@/components/ui/Card";
import { Legend, PageTitle, RequireData, Stat } from "@/components/finance/ui";
import { MonthBars } from "@/components/finance/MonthBars";
import { ValidationBadge } from "@/components/finance/ValidationBadge";
import { TopList } from "@/components/finance/TopList";
import { useFinanceData } from "@/finance/FinanceDataContext";
import { eur0, mesLongo, periodo, signed, signed0, TONE } from "@/finance/format";

export function PersonalOverview() {
  return (
    <RequireData contexto="pessoal">
      <Overview />
    </RequireData>
  );
}

function Overview() {
  const { dataset, issues } = useFinanceData();
  const meses = dataset!.meses;
  const tot = useMemo(() => {
    const despesa = meses.reduce((a, m) => a + m.despesa, 0);
    const receita = meses.reduce((a, m) => a + m.receita, 0);
    const cats = new Map<string, number>();
    for (const m of meses) for (const [c, v] of Object.entries(m.cats)) cats.set(c, (cats.get(c) ?? 0) + v.t);
    return { despesa, receita, saldo: receita - despesa, top: [...cats.entries()].sort((a, b) => b[1] - a[1]).slice(0, 8) };
  }, [meses]);

  return (
    <div className="space-y-4">
      <PageTitle title="Resumo pessoal" sub={periodo(meses)} right={<ValidationBadge contexto="pessoal" issues={issues} />} />

      <div className="grid grid-cols-2 gap-3 md:grid-cols-4">
        <Stat label="Despesa" value={eur0(tot.despesa)} tone={TONE.despesa} />
        <Stat label="Receita" value={eur0(tot.receita)} tone={TONE.receita} />
        <Stat label="Saldo" value={signed0(tot.saldo)} tone={tot.saldo >= 0 ? TONE.receita : TONE.despesa} />
        <Stat label="Despesa média/mês" value={eur0(tot.despesa / meses.length)} sub={`${meses.length} meses`} />
      </div>

      <Card>
        <CardHeader>
          <CardTitle>Mês a mês</CardTitle>
          <Legend items={[{ label: "Despesa", tone: TONE.despesa }, { label: "Receita", tone: TONE.receita }]} />
        </CardHeader>
        <MonthBars
          items={meses.map((m) => ({ k: m.k, a: m.despesa, b: m.receita }))}
          series={[{ label: "Despesa", tone: TONE.despesa }, { label: "Receita", tone: TONE.receita }]}
          linkBase="/pessoal/mes"
        />
      </Card>

      <div className="grid gap-4 md:grid-cols-2">
        <Card>
          <CardHeader>
            <CardTitle>Meses</CardTitle>
          </CardHeader>
          <ul className="divide-y divide-[var(--color-border-soft)]">
            {[...meses].reverse().map((m) => {
              const s = m.receita - m.despesa;
              return (
                <li key={m.k}>
                  <Link to={`/pessoal/mes/${m.k}`} className="flex items-center justify-between py-2.5 text-sm hover:text-[var(--color-accent)]">
                    <span className="capitalize">{mesLongo(m.k)}</span>
                    <span className="flex gap-4 tabular-nums">
                      <span className="hidden text-[var(--color-text-muted)] sm:inline">{eur0(m.despesa)}</span>
                      <span style={{ color: s >= 0 ? TONE.receita : TONE.despesa }}>{signed(s)}</span>
                    </span>
                  </Link>
                </li>
              );
            })}
          </ul>
        </Card>
        <Card>
          <CardHeader>
            <CardTitle>Maiores categorias</CardTitle>
          </CardHeader>
          <TopList items={tot.top} />
        </Card>
      </div>
    </div>
  );
}
