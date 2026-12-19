import { useMemo } from "react";
import { Link } from "react-router-dom";
import { AlertTriangle, CheckCircle2 } from "lucide-react";
import { Card, CardHeader, CardTitle } from "@/components/ui/Card";
import { usePersonalData } from "@/personal/PersonalDataContext";
import { eur, eur0, mesCurto, mesLongo, signed, TONE } from "@/personal/format";
import type { MesDashboard } from "@/personal/types";
import { PageTitle, RequireDataset, Stat } from "./shared";

export function PersonalOverview() {
  return (
    <RequireDataset>
      <Overview />
    </RequireDataset>
  );
}

function Overview() {
  const { dataset, issues } = usePersonalData();
  const meses = dataset!.meses;
  const tot = useMemo(() => {
    const despesa = meses.reduce((a, m) => a + m.despesa, 0);
    const receita = meses.reduce((a, m) => a + m.receita, 0);
    const cats = new Map<string, number>();
    for (const m of meses) for (const [c, v] of Object.entries(m.cats)) cats.set(c, (cats.get(c) ?? 0) + v.t);
    const top = [...cats.entries()].sort((a, b) => b[1] - a[1]).slice(0, 8);
    return { despesa, receita, saldo: receita - despesa, top };
  }, [meses]);

  const periodo = `${mesLongo(meses[0].k).split(" ")[0]} a ${mesLongo(meses[meses.length - 1].k)}`;

  return (
    <div className="space-y-4">
      <PageTitle
        title="Resumo pessoal"
        sub={periodo}
        right={
          <Link
            to="/pessoal/dados"
            className="flex items-center gap-1.5 text-xs text-[var(--color-text-muted)]"
            title={issues.map((i) => `${i.mes}: ${i.detalhe}`).join("\n")}
          >
            {issues.length ? (
              <>
                <AlertTriangle size={14} className="text-[var(--kpi-iva-apurado)]" /> {issues.length} divergências
              </>
            ) : (
              <>
                <CheckCircle2 size={14} className="text-[var(--kpi-receita)]" /> validado
              </>
            )}
          </Link>
        }
      />

      <div className="grid grid-cols-2 gap-3 md:grid-cols-4">
        <Stat label="Despesa" value={eur0(tot.despesa)} tone={TONE.despesa} />
        <Stat label="Receita" value={eur0(tot.receita)} tone={TONE.receita} />
        <Stat
          label="Saldo"
          value={signed(tot.saldo)}
          tone={tot.saldo >= 0 ? TONE.receita : TONE.despesa}
        />
        <Stat label="Despesa média/mês" value={eur0(tot.despesa / meses.length)} sub={`${meses.length} meses`} />
      </div>

      <Card>
        <CardHeader>
          <CardTitle>Mês a mês</CardTitle>
          <Legend />
        </CardHeader>
        <MonthBars meses={meses} />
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
          <div className="space-y-2.5">
            {tot.top.map(([c, v]) => (
              <div key={c}>
                <div className="flex justify-between text-sm">
                  <span>{c}</span>
                  <span className="tabular-nums text-[var(--color-text-muted)]">{eur(v)}</span>
                </div>
                <div className="mt-1 h-1.5 rounded-full bg-[var(--color-surface-2)]">
                  <div className="h-1.5 rounded-full bg-[var(--color-accent)]" style={{ width: `${(v / tot.top[0][1]) * 100}%` }} />
                </div>
              </div>
            ))}
          </div>
        </Card>
      </div>
    </div>
  );
}

function Legend() {
  return (
    <div className="flex gap-3 text-xs text-[var(--color-text-muted)]">
      <span className="flex items-center gap-1"><i className="h-2 w-2 rounded-sm" style={{ background: TONE.despesa }} />Despesa</span>
      <span className="flex items-center gap-1"><i className="h-2 w-2 rounded-sm" style={{ background: TONE.receita }} />Receita</span>
    </div>
  );
}

function MonthBars({ meses }: { meses: MesDashboard[] }) {
  const max = Math.max(...meses.flatMap((m) => [m.despesa, m.receita]));
  return (
    <div className="flex h-44 items-end gap-1.5 md:gap-3">
      {meses.map((m) => (
        <Link key={m.k} to={`/pessoal/mes/${m.k}`} className="group flex flex-1 flex-col items-center gap-1" title={`${mesLongo(m.k)}\nDespesa ${eur(m.despesa)}\nReceita ${eur(m.receita)}`}>
          <div className="flex h-36 w-full items-end justify-center gap-[2px]">
            <div className="w-1/2 max-w-4 rounded-t" style={{ height: `${(m.despesa / max) * 100}%`, background: TONE.despesa }} />
            <div className="w-1/2 max-w-4 rounded-t" style={{ height: `${(m.receita / max) * 100}%`, background: TONE.receita }} />
          </div>
          <span className="text-[10px] capitalize text-[var(--color-text-muted)] group-hover:text-[var(--color-text)]">{mesCurto(m.k)}</span>
        </Link>
      ))}
    </div>
  );
}
