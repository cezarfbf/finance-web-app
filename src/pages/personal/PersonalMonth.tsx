import { Navigate, useParams } from "react-router-dom";
import { Card, CardHeader, CardTitle } from "@/components/ui/Card";
import { PageTitle, RequireData, Stat } from "@/components/finance/ui";
import { CategoryList, type CategoryRow } from "@/components/finance/CategoryList";
import { MonthNav } from "@/components/finance/MonthNav";
import { useFinanceData } from "@/finance/FinanceDataContext";
import { brl, eur0, mesTitulo, signed0, TONE } from "@/finance/format";
import { corDespesa, corReceita, GENERICA } from "@/personal/regras";
import type { CategoriaMes } from "@/personal/types";

export function PersonalMonth() {
  return (
    <RequireData contexto="pessoal">
      <Month />
    </RequireData>
  );
}

/** Origin mix text, as in dashboard_pessoal.html. */
function mix(c: CategoriaMes): string | undefined {
  const emp = c.emp ?? 0;
  const p = [c.pt > 0 && `PT ${eur0(c.pt)}`, c.br > 0 && `BR ${eur0(c.br)}`, emp > 0 && `Empresa ${eur0(emp)}`].filter(Boolean);
  if (p.length > 1) return p.join(" · ");
  if (emp > 0 && !c.pt && !c.br) return "conta empresa";
  if (c.br > 0 && !c.pt) return "Brasil";
  return undefined;
}

function Month() {
  const { k } = useParams();
  const { dataset } = useFinanceData();
  const meses = dataset!.meses;
  const idx = meses.findIndex((m) => m.k === k);
  const m = meses[idx];
  if (!m) return <Navigate to={`/pessoal/mes/${meses[meses.length - 1].k}`} replace />;

  const ops = dataset!.operacoes.filter((o) => o.mes === m.k && o.fluxo === "despesa");
  const saldo = m.receita - m.despesa;
  const rows: CategoryRow[] = Object.entries(m.cats)
    .sort((a, b) => b[1].t - a[1].t)
    .map(([nome, c]) => {
      const opsCat = ops.filter((o) => o.categoria === nome);
      const tags = [GENERICA.has(nome) ? "por categorizar" : null, mix(c)].filter(Boolean).join(" · ") || undefined;
      return {
        nome,
        t: c.t,
        n: c.n,
        tone: corDespesa(nome),
        share: c.t / m.despesa,
        tags: GENERICA.has(nome) ? <span className="text-[var(--kpi-iva-apurado)]">{tags}</span> : tags,
        detalhes: opsCat.length
          ? opsCat.map((o) => ({
              data: o.data,
              prefix: o.origem,
              label: o.descricao,
              valor: o.valorEur,
              aviso: o.confianca && o.confianca !== "confirmado" ? o.confianca : undefined,
            }))
          : (c.i ?? []).map(([d, v, or]) => ({ prefix: or, label: d, valor: v })),
        restantes: !opsCat.length && c.i?.length && c.i.length < c.n ? c.n - c.i.length : undefined,
      };
    });
  if (m.cats_br_only)
    rows.push({ nome: "Portugal — sem quebra por categoria", t: m.despesa_pt, tone: TONE.despesa, share: m.despesa_pt / m.despesa, tags: "por curar", faded: true });

  const tags = [!m.despesa_curada && "PT estimado", m.despesa_incompleta && "incompleto"].filter(Boolean) as string[];

  return (
    <div className="space-y-4">
      <PageTitle
        title={mesTitulo(m.k)}
        sub={tags.join(" · ") || undefined}
        right={<MonthNav base="/pessoal/mes" prev={meses[idx - 1]?.k} next={meses[idx + 1]?.k} />}
      />
      <div className="grid grid-cols-3 gap-3">
        <Stat label="Receitas" value={eur0(m.receita)} tone={TONE.receita} />
        <Stat label="Despesas" value={eur0(m.despesa)} tone={TONE.despesa} />
        <Stat label="Saldo" value={signed0(saldo)} tone={saldo >= 0 ? TONE.receita : TONE.despesa} />
      </div>
      <p className="text-xs text-[var(--color-text-muted)]">
        Portugal {eur0(m.despesa_pt)} · Brasil {eur0(m.despesa_br)} ({brl(m.brl)} @ {m.taxa})
        {m.despesa_emp ? ` · Conta empresa ${eur0(m.despesa_emp)}` : ""}
      </p>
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
          <CategoryList
            rows={Object.entries(m.rec)
              .sort((a, b) => b[1] - a[1])
              .map(([nome, v]) => ({ nome, t: v, tone: corReceita(nome), share: v / m.receita }))}
          />
        </Card>
      </div>
    </div>
  );
}
