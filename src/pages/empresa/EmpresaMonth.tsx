import { useState } from "react";
import { Navigate, useParams } from "react-router-dom";
import { Card, CardHeader, CardTitle } from "@/components/ui/Card";
import { Legend, PageTitle, RequireData, SegmentBar, Stat } from "@/components/finance/ui";
import { CategoryList, type CategoryRow } from "@/components/finance/CategoryList";
import { MonthNav } from "@/components/finance/MonthNav";
import { useFinanceData } from "@/finance/FinanceDataContext";
import { eur, eur0, mesTitulo, signed, TONE } from "@/finance/format";
import { NATUREZAS, natureza, ordemNatureza } from "@/empresa/labels";

export function EmpresaMonth() {
  return (
    <RequireData contexto="empresa">
      <Month />
    </RequireData>
  );
}

function Month() {
  const { k } = useParams();
  const { empresa } = useFinanceData();
  const [verInternos, setVerInternos] = useState(false);
  const meses = empresa!.meses;
  const idx = meses.findIndex((m) => m.k === k);
  const m = meses[idx];
  if (!m) return <Navigate to={`/empresa/mes/${meses[meses.length - 1].k}`} replace />;

  const tx = empresa!.transacoes.filter((t) => t.mes === m.k);
  const despesas = m.operacional + m.impostos + m.retirada;
  const rows: CategoryRow[] = Object.entries(m.cats)
    .filter(([, c]) => c.nat !== "interno")
    .sort((a, b) => ordemNatureza(a[1].nat) - ordemNatureza(b[1].nat) || b[1].t - a[1].t)
    .map(([nome, c]) => {
      const base = c.nat === "receita" ? m.receita : c.nat === "financiamento" ? 0 : despesas;
      return {
        nome,
        t: c.t,
        n: c.n,
        tone: natureza(c.nat).tone,
        share: base ? c.t / base : undefined,
        tags: natureza(c.nat).label,
        faded: c.nat === "financiamento",
        detalhes: tx.filter((t) => t.categoria === nome).map((t) => ({ data: t.data, label: t.descricao, valor: t.valor })),
      };
    });
  // Flat list as in the company dashboard: natureza → categoria → data.
  const nInternos = tx.filter((t) => t.natureza === "interno").length;
  const lista = tx
    .filter((t) => verInternos || t.natureza !== "interno")
    .sort(
      (a, b) =>
        ordemNatureza(a.natureza) - ordemNatureza(b.natureza) || a.categoria.localeCompare(b.categoria, "pt") || a.data.localeCompare(b.data),
    );

  return (
    <div className="space-y-4">
      <PageTitle
        title={mesTitulo(m.k)}
        sub={`${tx.length - nInternos} lançamentos · ${nInternos} movimentos internos excluídos · saldo em conta ${eur(m.saldo_conta)}`}
        right={<MonthNav base="/empresa/mes" prev={meses[idx - 1]?.k} next={meses[idx + 1]?.k} />}
      />
      <div className="grid grid-cols-2 gap-3 md:grid-cols-4">
        <Stat label="Receita" value={eur(m.receita)} tone={TONE.receita} />
        <Stat label="Despesas" value={eur(despesas)} tone={TONE.despesa} />
        <Stat
          label="Resultado"
          value={signed(m.resultado)}
          tone={m.resultado >= 0 ? TONE.receita : TONE.despesa}
          sub={m.receita ? `margem ${((m.resultado / m.receita) * 100).toFixed(0)}%` : undefined}
        />
        <Stat
          label="Caixa no fim do mês"
          value={eur0(m.saldo_conta + m.saldo_juros)}
          sub={`conta ${eur0(m.saldo_conta)} · juros ${eur0(m.saldo_juros)}${m.saldo_juros_estimado ? " (est.)" : ""}`}
        />
      </div>
      <Card className="p-4 md:p-6">
        <CardHeader>
          <CardTitle>Despesas por natureza</CardTitle>
        </CardHeader>
        <SegmentBar
          parts={[
            { label: "Operacional", value: m.operacional, tone: TONE.operacional },
            { label: "Impostos", value: m.impostos, tone: TONE.impostos },
            { label: "Retiradas", value: m.retirada, tone: TONE.retirada },
          ]}
        />
        {m.financiamento > 0 ? (
          <p className="mt-3 text-xs text-[var(--color-text-muted)]">Financiamento recebido: {eur(m.financiamento)} (não conta como receita)</p>
        ) : null}
      </Card>
      <Card className="p-4 md:p-6">
        <CardHeader>
          <CardTitle>Categorias</CardTitle>
          <Legend items={NATUREZAS.filter((n) => n.id !== "interno").map((n) => ({ label: n.label, tone: n.tone }))} />
        </CardHeader>
        <CategoryList rows={rows} />
      </Card>
      <Card className="p-4 md:p-6">
        <CardHeader>
          <CardTitle>Lançamentos</CardTitle>
          {nInternos > 0 && (
            <label className="flex items-center gap-1.5 text-xs text-[var(--color-text-muted)]">
              <input type="checkbox" checked={verInternos} onChange={(ev) => setVerInternos(ev.target.checked)} />
              ver internos ({nInternos})
            </label>
          )}
        </CardHeader>
        <ul className="divide-y divide-[var(--color-border-soft)] text-sm">
          {lista.map((t, i) => (
            <li key={i} className={`flex items-start justify-between gap-3 py-1.5 ${t.natureza === "interno" ? "opacity-50" : ""}`}>
              <span className="flex min-w-0 items-start gap-2">
                <span className="mt-1.5 size-2 shrink-0 rounded-sm" style={{ background: natureza(t.natureza).tone }} />
                <span className="min-w-0">
                  <span className="text-xs text-[var(--color-text-muted)]">
                    {t.data.slice(8, 10)}/{t.data.slice(5, 7)} · {t.categoria}
                  </span>
                  <span className="block truncate">{t.descricao}</span>
                </span>
              </span>
              <span className="shrink-0 tabular-nums" style={{ color: t.valor >= 0 ? TONE.receita : undefined }}>
                {eur(t.valor)}
              </span>
            </li>
          ))}
        </ul>
      </Card>
    </div>
  );
}
