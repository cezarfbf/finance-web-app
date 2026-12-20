import { useMemo } from "react";
import { Link } from "react-router-dom";
import { Card, CardHeader, CardTitle } from "@/components/ui/Card";
import { Legend, PageTitle, RequireData, Stat } from "@/components/finance/ui";
import { MonthBars } from "@/components/finance/MonthBars";
import { CategoryList } from "@/components/finance/CategoryList";
import { ValidationBadge } from "@/components/finance/ValidationBadge";
import { useFinanceData } from "@/finance/FinanceDataContext";
import { eur, eur0, mesCurto, mesLongo, signed0, TONE } from "@/finance/format";
import { despesas, indicadores } from "@/empresa/indicadores";
import { natureza, ordemNatureza } from "@/empresa/labels";
import type { Natureza } from "@/empresa/types";

export function EmpresaOverview() {
  return (
    <RequireData contexto="empresa">
      <Overview />
    </RequireData>
  );
}

const pc = (v: number) => `${(v * 100).toFixed(0)}%`;
const cor = (v: number) => (v >= 0 ? TONE.receita : TONE.despesa);

function Overview() {
  const { empresa, empresaIssues } = useFinanceData();
  const e = empresa!;
  const meses = e.meses;
  const prev = e.projecao?.meses ?? [];
  const ult = meses[meses.length - 1];
  const ind = useMemo(() => indicadores(e), [e]);
  const ate = mesLongo(ult.k).split(" ")[0];

  const fluxo = useMemo(() => {
    const cats = new Map<string, { t: number; n: number; nat: Natureza }>();
    for (const m of meses)
      for (const [c, v] of Object.entries(m.cats)) {
        if (v.nat === "interno") continue;
        const x = cats.get(c) ?? { t: 0, n: 0, nat: v.nat };
        x.t += v.t;
        x.n += v.n;
        cats.set(c, x);
      }
    return [...cats.entries()].sort((a, b) => ordemNatureza(a[1].nat) - ordemNatureza(b[1].nat) || b[1].t - a[1].t);
  }, [meses]);

  const linhas = [...meses.map((m) => ({ ...m, previsto: false })), ...prev.map((m) => ({ ...m, previsto: true }))];

  return (
    <div className="space-y-4">
      <PageTitle
        title="Resumo da empresa"
        sub={`${ind.lancamentos} lançamentos · ${ind.internos} movimentos internos excluídos · saldo em conta ${eur(ult.saldo_conta)}`}
        right={<ValidationBadge contexto="empresa" issues={empresaIssues} />}
      />

      <h3 className="text-xs uppercase tracking-wide text-[var(--color-text-muted)]">Realizado janeiro a {ate}</h3>
      <div className="grid grid-cols-2 gap-3 md:grid-cols-3 xl:grid-cols-6">
        <Stat label="Receita" value={eur0(ind.real.receita)} tone={TONE.receita} sub={`média ${eur0(ind.mediaReceita)}/mês`} />
        <Stat label="Despesas" value={eur0(ind.real.despesas)} tone={TONE.despesa} sub={`burn ${eur0(ind.burn)}/mês`} />
        <Stat label="Resultado" value={signed0(ind.real.resultado)} tone={cor(ind.real.resultado)} sub={`margem ${pc(ind.margem)}`} />
        <Stat label="Retiradas" value={eur0(ind.real.retirada)} tone={TONE.retirada} sub={`${pc(ind.pctRetiradas)} da receita`} />
        <Stat label="Impostos" value={eur0(ind.real.impostos)} tone={TONE.impostos} sub={`carga ${pc(ind.cargaFiscal)} da receita`} />
        <Stat
          label="Impostos + operacional"
          value={pc(ind.impOpSemVortal)}
          sub={`sem Vortal, da receita${ind.temProjecao ? ` · previsto ano ${pc(ind.impOpSemVortalAno)}` : ""}`}
        />
      </div>
      <Stat
        label="Caixa"
        value={eur0(ult.saldo_conta + ult.saldo_juros)}
        sub={`conta ${eur0(ult.saldo_conta)} · juros ${eur0(ult.saldo_juros)}${ult.saldo_juros_estimado ? " (est.)" : ""}${
          meses.some((m) => m.financiamento) ? ` · financiamento recebido ${eur0(meses.reduce((a, m) => a + m.financiamento, 0))} (fora do resultado)` : ""
        }`}
      />

      <Card>
        <CardHeader>
          <CardTitle>Mês a mês · realizado e previsto</CardTitle>
          <Legend items={[{ label: "Receita", tone: TONE.receita }, { label: "Despesas", tone: TONE.despesa }]} />
        </CardHeader>
        <MonthBars
          items={linhas.map((m) => ({
            k: m.k,
            faded: m.previsto,
            noLink: m.previsto,
            bars: [[{ label: "Receita", v: m.receita, tone: TONE.receita }], [{ label: "Despesas", v: despesas(m), tone: TONE.despesa }]],
          }))}
          linkBase="/empresa/mes"
        />
      </Card>

      <Card>
        <CardHeader>
          <CardTitle>Demonstração de resultado</CardTitle>
        </CardHeader>
        <div className="-mx-1 overflow-x-auto">
          <table className="w-full min-w-[560px] text-right text-sm tabular-nums">
            <thead className="text-[0.7rem] uppercase text-[var(--color-text-muted)]">
              <tr>
                {["Mês", "Receita", "Operacional", "Impostos", "Retiradas", "Despesas", "Resultado"].map((h, i) => (
                  <th key={h} className={i === 0 ? "py-1.5 pl-1 text-left" : "py-1.5"}>
                    {h}
                  </th>
                ))}
              </tr>
            </thead>
            <tbody className="divide-y divide-[var(--color-border-soft)]">
              {linhas.map((m) => (
                <tr key={m.k} className={m.previsto ? "text-[var(--color-text-muted)] italic" : ""}>
                  <td className="py-1.5 pl-1 text-left capitalize">
                    {m.previsto ? (
                      <>{mesCurto(m.k)} <span className="normal-case">prev.</span></>
                    ) : (
                      <Link to={`/empresa/mes/${m.k}`} className="hover:text-[var(--color-accent)]">
                        {mesCurto(m.k)}
                      </Link>
                    )}
                  </td>
                  <td>{eur0(m.receita)}</td>
                  <td>{eur0(m.operacional)}</td>
                  <td>{eur0(m.impostos)}</td>
                  <td>{eur0(m.retirada)}</td>
                  <td>{eur0(despesas(m))}</td>
                  <td style={{ color: cor(m.resultado) }}>{signed0(m.resultado)}</td>
                </tr>
              ))}
              <tr className="font-semibold">
                <td className="py-1.5 pl-1 text-left">{ind.temProjecao ? "Ano (prev.)" : "Total"}</td>
                <td>{eur0(ind.ano.receita)}</td>
                <td>{eur0(ind.ano.operacional)}</td>
                <td>{eur0(ind.ano.impostos)}</td>
                <td>{eur0(ind.ano.retirada)}</td>
                <td>{eur0(ind.ano.despesas)}</td>
                <td style={{ color: cor(ind.ano.resultado) }}>{signed0(ind.ano.resultado)}</td>
              </tr>
            </tbody>
          </table>
        </div>
        {ind.temProjecao && (
          <p className="mt-3 text-xs text-[var(--color-text-muted)]">
            Fecho previsto: resultado {signed0(ind.ano.resultado)} sobre receita {eur0(ind.ano.receita)} (margem {pc(ind.margemAno)}).
          </p>
        )}
      </Card>

      <div className="grid gap-4 md:grid-cols-2">
        <Card>
          <CardHeader>
            <CardTitle>Onde o dinheiro entra e sai</CardTitle>
          </CardHeader>
          <CategoryList
            rows={fluxo.map(([nome, c]) => {
              const base = c.nat === "receita" ? ind.real.receita : c.nat === "financiamento" ? c.t : ind.real.despesas;
              return { nome, t: c.t, n: c.n, tone: natureza(c.nat).tone, share: c.t / base, tags: natureza(c.nat).label, faded: c.nat === "financiamento" };
            })}
          />
        </Card>
        {e.projecao && (
          <Card className="h-fit">
            <CardHeader>
              <CardTitle>Base da projeção</CardTitle>
            </CardHeader>
            <div className="-mx-1 overflow-x-auto">
              <table className="w-full min-w-[440px] text-right text-sm tabular-nums">
                <thead className="text-[0.7rem] uppercase text-[var(--color-text-muted)]">
                  <tr>
                    <th className="py-1.5 pl-1 text-left">Categoria</th>
                    <th className="text-left">Base</th>
                    <th>Valor</th>
                    <th>Vezes</th>
                    <th>Total previsto</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-[var(--color-border-soft)]">
                  {e.projecao.base
                    .filter((b) => b.total > 0)
                    .sort((a, b) => ordemNatureza(a.natureza) - ordemNatureza(b.natureza) || b.total - a.total)
                    .map((b) => (
                      <tr key={b.categoria}>
                        <td className="py-1.5 pl-1 text-left">
                          <span className="mr-1.5 inline-block size-2 rounded-sm" style={{ background: natureza(b.natureza).tone }} />
                          {b.categoria}
                        </td>
                        <td className="text-left text-xs text-[var(--color-text-muted)]">{b.base}</td>
                        <td>{eur(b.valor)}</td>
                        <td>{b.vezes}</td>
                        <td>{eur0(b.total)}</td>
                      </tr>
                    ))}
                </tbody>
              </table>
            </div>
            <p className="mt-3 text-xs text-[var(--color-text-muted)]">{e.projecao.regras}</p>
            <p className="mt-1 text-xs text-[var(--color-text-muted)]">
              Não projetadas: {e.projecao.base.filter((b) => b.total === 0).map((b) => b.categoria).join(", ") || "—"}.
            </p>
          </Card>
        )}
      </div>
      {!e.projecao && <p className="text-xs text-[var(--color-text-muted)]">Sem projeção neste ficheiro. Gera com gerar_financas_empresa.py.</p>}
    </div>
  );
}
