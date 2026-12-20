import { useMemo } from "react";
import { Link } from "react-router-dom";
import { Card, CardHeader, CardTitle } from "@/components/ui/Card";
import { Legend, PageTitle, RequireData, Stat } from "@/components/finance/ui";
import { MonthBars } from "@/components/finance/MonthBars";
import { CategoryList } from "@/components/finance/CategoryList";
import { ValidationBadge } from "@/components/finance/ValidationBadge";
import { useFinanceData } from "@/finance/FinanceDataContext";
import { eur0, mesLongo, periodo, signed0, TONE } from "@/finance/format";
import { corDespesa, FIXO, mediaPorCategoria, resumoPessoal } from "@/personal/regras";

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
  const r = useMemo(() => resumoPessoal(meses), [meses]);
  const med = useMemo(() => mediaPorCategoria(meses), [meses]);
  const ate = mesLongo(meses[meses.length - 1].k).split(" ")[0];

  return (
    <div className="space-y-4">
      <PageTitle title="Resumo pessoal" sub={periodo(meses)} right={<ValidationBadge contexto="pessoal" issues={issues} />} />

      <div className="grid grid-cols-1 gap-3 sm:grid-cols-3">
        <Stat label="Receita média" value={eur0(r.receitaMedia)} tone={TONE.receita} sub="inclui cartão alimentação, FGTS e empresa" />
        <Stat label="Despesa média" value={eur0(r.despesaMedia)} tone={TONE.despesa} sub={`conta empresa: ${eur0(r.empresaTotal)} no período`} />
        <Stat
          label="Saldo acumulado"
          value={signed0(r.saldoAcumulado)}
          tone={r.saldoAcumulado >= 0 ? TONE.receita : TONE.despesa}
          sub={`janeiro a ${ate}`}
        />
      </div>

      <Card>
        <CardHeader>
          <CardTitle>Mês a mês</CardTitle>
          <Legend
            items={[
              { label: "Receita", tone: TONE.receita },
              { label: "Portugal", tone: TONE.pt },
              { label: "Brasil", tone: TONE.br },
              { label: "Empresa", tone: TONE.emp },
            ]}
          />
        </CardHeader>
        <MonthBars
          items={meses.map((m) => ({
            k: m.k,
            faded: !m.despesa_curada,
            bars: [
              [{ label: "Receita", v: m.receita, tone: TONE.receita }],
              [
                { label: "Portugal", v: m.despesa_pt, tone: TONE.pt },
                { label: "Brasil", v: m.despesa_br, tone: TONE.br },
                { label: "Empresa", v: m.despesa_emp ?? 0, tone: TONE.emp },
              ],
            ],
          }))}
          linkBase="/pessoal/mes"
        />
        {meses.some((m) => !m.despesa_curada) && <p className="mt-2 text-xs text-[var(--color-text-muted)]">Meses esbatidos: PT por curar.</p>}
      </Card>

      <div className="grid gap-4 md:grid-cols-[1fr_2fr]">
        <Card className="h-fit">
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
                      <span style={{ color: s >= 0 ? TONE.receita : TONE.despesa }}>{signed0(s)}</span>
                    </span>
                  </Link>
                </li>
              );
            })}
          </ul>
        </Card>
        <Card>
          <CardHeader>
            <CardTitle>Média por categoria</CardTitle>
          </CardHeader>
          <p className="mb-2 text-xs text-[var(--color-text-muted)]">
            PT: {med.curados} meses curados · BR+empresa: {med.completos} meses · fixo {eur0(med.fixo)} ({((med.fixo / med.soma) * 100).toFixed(0)}%) ·
            variável {eur0(med.soma - med.fixo)}
          </p>
          <CategoryList
            rows={med.linhas.map(([nome, v]) => ({ nome, t: v, tone: corDespesa(nome), share: v / med.soma, tags: FIXO.has(nome) ? "fixo" : undefined }))}
            total={{ label: "Total médio", value: med.soma }}
          />
        </Card>
      </div>
    </div>
  );
}
