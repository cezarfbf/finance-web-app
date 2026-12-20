import { Navigate, useParams } from "react-router-dom";
import { Card, CardHeader, CardTitle } from "@/components/ui/Card";
import { Dots, PageTitle, RequireData, SegmentBar, Stat } from "@/components/finance/ui";
import { CategoryList, type CategoryRow } from "@/components/finance/CategoryList";
import { MonthNav } from "@/components/finance/MonthNav";
import { useFinanceData } from "@/finance/FinanceDataContext";
import { eur, mesTitulo, signed, TONE } from "@/finance/format";

export function PersonalMonth() {
  return (
    <RequireData contexto="pessoal">
      <Month />
    </RequireData>
  );
}

function Month() {
  const { k } = useParams();
  const { dataset } = useFinanceData();
  const meses = dataset!.meses;
  const idx = meses.findIndex((m) => m.k === k);
  const m = meses[idx];
  if (!m) return <Navigate to={`/pessoal/mes/${meses[meses.length - 1].k}`} replace />;

  const ops = dataset!.operacoes.filter((o) => o.mes === m.k);
  const saldo = m.receita - m.despesa;
  const rows: CategoryRow[] = Object.entries(m.cats)
    .sort((a, b) => b[1].t - a[1].t)
    .map(([nome, c]) => {
      const opsCat = ops.filter((o) => o.fluxo === "despesa" && o.categoria === nome);
      return {
        nome,
        t: c.t,
        n: c.n,
        marker: (
          <Dots
            tones={[
              ...(c.pt > 0 ? [{ tone: TONE.pt, title: "Portugal" }] : []),
              ...(c.br > 0 ? [{ tone: TONE.br, title: "Brasil" }] : []),
              ...((c.emp ?? 0) > 0 ? [{ tone: TONE.emp, title: "Pago pela empresa" }] : []),
            ]}
          />
        ),
        detalhes: opsCat.length
          ? opsCat.map((o) => ({
              data: o.data,
              prefix: o.origem,
              label: o.descricao,
              valor: o.valorEur,
              aviso: o.confianca && o.confianca !== "confirmado" ? o.confianca : undefined,
            }))
          : (c.i ?? []).map(([d, v, or]) => ({ prefix: or, label: d, valor: v })),
      };
    });

  return (
    <div className="space-y-4">
      <PageTitle
        title={mesTitulo(m.k)}
        sub={`Câmbio EUR/BRL ${m.taxa}${m.despesa_incompleta ? " · incompleto" : ""}`}
        right={<MonthNav base="/pessoal/mes" prev={meses[idx - 1]?.k} next={meses[idx + 1]?.k} />}
      />
      <div className="grid grid-cols-2 gap-3 md:grid-cols-4">
        <Stat label="Despesa" value={eur(m.despesa)} tone={TONE.despesa} />
        <Stat label="Receita" value={eur(m.receita)} tone={TONE.receita} />
        <Stat label="Saldo" value={signed(saldo)} tone={saldo >= 0 ? TONE.receita : TONE.despesa} />
        <Card className="p-4 md:p-5">
          <div className="text-[0.7rem] uppercase tracking-wide text-[var(--color-text-muted)]">Origem</div>
          <SegmentBar
            parts={[
              { label: "PT", value: m.despesa_pt, tone: TONE.pt },
              { label: "BR", value: m.despesa_br, tone: TONE.br },
              { label: "Empresa", value: m.despesa_emp ?? 0, tone: TONE.emp },
            ]}
          />
        </Card>
      </div>
      <div className="grid gap-4 md:grid-cols-[2fr_1fr]">
        <Card className="p-4 md:p-6">
          <CardHeader>
            <CardTitle>Despesas por categoria</CardTitle>
          </CardHeader>
          <CategoryList rows={rows} />
        </Card>
        <Card className="h-fit p-4 md:p-6">
          <CardHeader>
            <CardTitle>Receitas</CardTitle>
          </CardHeader>
          <ul className="space-y-2 text-sm">
            {Object.entries(m.rec)
              .sort((a, b) => b[1] - a[1])
              .map(([nome, v]) => (
                <li key={nome} className="flex justify-between gap-2">
                  <span>{nome}</span>
                  <span className="tabular-nums" style={{ color: TONE.receita }}>
                    {eur(v)}
                  </span>
                </li>
              ))}
          </ul>
        </Card>
      </div>
    </div>
  );
}
