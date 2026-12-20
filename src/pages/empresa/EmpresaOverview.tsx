import { useMemo } from "react";
import { Link } from "react-router-dom";
import { Card, CardHeader, CardTitle } from "@/components/ui/Card";
import { Legend, PageTitle, RequireData, SegmentBar, Stat } from "@/components/finance/ui";
import { MonthBars } from "@/components/finance/MonthBars";
import { ValidationBadge } from "@/components/finance/ValidationBadge";
import { TopList } from "@/components/finance/TopList";
import { useFinanceData } from "@/finance/FinanceDataContext";
import { eur0, mesLongo, periodo, signed, signed0, TONE } from "@/finance/format";

export function EmpresaOverview() {
  return (
    <RequireData contexto="empresa">
      <Overview />
    </RequireData>
  );
}

const saidas = (m: { operacional: number; impostos: number; retirada: number }) => m.operacional + m.impostos + m.retirada;

function Overview() {
  const { empresa, empresaIssues } = useFinanceData();
  const meses = empresa!.meses;
  const ult = meses[meses.length - 1];
  const tot = useMemo(() => {
    const s = (f: (m: (typeof meses)[number]) => number) => meses.reduce((a, m) => a + f(m), 0);
    const cats = new Map<string, number>();
    for (const m of meses)
      for (const [c, v] of Object.entries(m.cats))
        if (v.nat === "operacional" || v.nat === "impostos" || v.nat === "retirada") cats.set(c, (cats.get(c) ?? 0) + v.t);
    return {
      receita: s((m) => m.receita),
      operacional: s((m) => m.operacional),
      impostos: s((m) => m.impostos),
      retirada: s((m) => m.retirada),
      resultado: s((m) => m.resultado),
      financiamento: s((m) => m.financiamento),
      top: [...cats.entries()].sort((a, b) => b[1] - a[1]).slice(0, 8),
    };
  }, [meses]);
  const caixa = ult.saldo_conta + ult.saldo_juros;

  return (
    <div className="space-y-4">
      <PageTitle title="Resumo da empresa" sub={periodo(meses)} right={<ValidationBadge contexto="empresa" issues={empresaIssues} />} />

      <div className="grid grid-cols-2 gap-3 md:grid-cols-4">
        <Stat label="Receita" value={eur0(tot.receita)} tone={TONE.receita} />
        <Stat label="Resultado" value={signed0(tot.resultado)} tone={tot.resultado >= 0 ? TONE.receita : TONE.despesa} sub="receita − saídas" />
        <Stat label="Retiradas" value={eur0(tot.retirada)} tone={TONE.retirada} sub="salário, refeição, remote, restaurantes" />
        <Stat
          label="Caixa"
          value={eur0(caixa)}
          sub={`conta ${eur0(ult.saldo_conta)} · juros ${eur0(ult.saldo_juros)}${ult.saldo_juros_estimado ? " (est.)" : ""}`}
        />
      </div>

      <Card>
        <CardHeader>
          <CardTitle>Para onde vai a receita</CardTitle>
        </CardHeader>
        <SegmentBar
          parts={[
            { label: "Operacional", value: tot.operacional, tone: TONE.operacional },
            { label: "Impostos", value: tot.impostos, tone: TONE.impostos },
            { label: "Retiradas", value: tot.retirada, tone: TONE.retirada },
            { label: "Resultado", value: Math.max(tot.resultado, 0), tone: TONE.receita },
          ]}
        />
        {tot.financiamento > 0 ? (
          <p className="mt-3 text-xs text-[var(--color-text-muted)]">
            Financiamento recebido (fora do resultado): {eur0(tot.financiamento)}
          </p>
        ) : null}
      </Card>

      <Card>
        <CardHeader>
          <CardTitle>Mês a mês</CardTitle>
          <Legend items={[{ label: "Saídas", tone: TONE.despesa }, { label: "Receita", tone: TONE.receita }]} />
        </CardHeader>
        <MonthBars
          items={meses.map((m) => ({ k: m.k, a: saidas(m), b: m.receita }))}
          series={[{ label: "Saídas", tone: TONE.despesa }, { label: "Receita", tone: TONE.receita }]}
          linkBase="/empresa/mes"
        />
      </Card>

      <div className="grid gap-4 md:grid-cols-2">
        <Card>
          <CardHeader>
            <CardTitle>Meses</CardTitle>
          </CardHeader>
          <ul className="divide-y divide-[var(--color-border-soft)]">
            {[...meses].reverse().map((m) => (
              <li key={m.k}>
                <Link to={`/empresa/mes/${m.k}`} className="flex items-center justify-between py-2.5 text-sm hover:text-[var(--color-accent)]">
                  <span className="capitalize">{mesLongo(m.k)}</span>
                  <span className="flex gap-4 tabular-nums">
                    <span className="hidden text-[var(--color-text-muted)] sm:inline">{eur0(m.receita)}</span>
                    <span style={{ color: m.resultado >= 0 ? TONE.receita : TONE.despesa }}>{signed(m.resultado)}</span>
                  </span>
                </Link>
              </li>
            ))}
          </ul>
        </Card>
        <Card>
          <CardHeader>
            <CardTitle>Maiores saídas</CardTitle>
          </CardHeader>
          <TopList items={tot.top} />
        </Card>
      </div>
    </div>
  );
}
