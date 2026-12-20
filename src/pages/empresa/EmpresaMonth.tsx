import { Navigate, useParams } from "react-router-dom";
import { Card, CardHeader, CardTitle } from "@/components/ui/Card";
import { Dots, Legend, PageTitle, RequireData, SegmentBar, Stat } from "@/components/finance/ui";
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
  const meses = empresa!.meses;
  const idx = meses.findIndex((m) => m.k === k);
  const m = meses[idx];
  if (!m) return <Navigate to={`/empresa/mes/${meses[meses.length - 1].k}`} replace />;

  const tx = empresa!.transacoes.filter((t) => t.mes === m.k);
  const saidas = m.operacional + m.impostos + m.retirada;
  const rows = (internos: boolean): CategoryRow[] =>
    Object.entries(m.cats)
      .filter(([, c]) => (c.nat === "interno") === internos)
      .sort((a, b) => ordemNatureza(a[1].nat) - ordemNatureza(b[1].nat) || b[1].t - a[1].t)
      .map(([nome, c]) => ({
        nome,
        t: c.t,
        n: c.n,
        marker: <Dots tones={[{ tone: natureza(c.nat).tone, title: natureza(c.nat).label }]} />,
        detalhes: tx.filter((t) => t.categoria === nome).map((t) => ({ data: t.data, label: t.descricao, valor: t.valor })),
      }));
  const internos = rows(true);

  return (
    <div className="space-y-4">
      <PageTitle
        title={mesTitulo(m.k)}
        sub={`${tx.length} lançamentos na conta Vivid`}
        right={<MonthNav base="/empresa/mes" prev={meses[idx - 1]?.k} next={meses[idx + 1]?.k} />}
      />
      <div className="grid grid-cols-2 gap-3 md:grid-cols-4">
        <Stat label="Receita" value={eur(m.receita)} tone={TONE.receita} />
        <Stat label="Saídas" value={eur(saidas)} tone={TONE.despesa} />
        <Stat label="Resultado" value={signed(m.resultado)} tone={m.resultado >= 0 ? TONE.receita : TONE.despesa} />
        <Stat
          label="Caixa no fim do mês"
          value={eur0(m.saldo_conta + m.saldo_juros)}
          sub={`conta ${eur0(m.saldo_conta)} · juros ${eur0(m.saldo_juros)}${m.saldo_juros_estimado ? " (est.)" : ""}`}
        />
      </div>
      <Card className="p-4 md:p-6">
        <CardHeader>
          <CardTitle>Saídas por natureza</CardTitle>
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
        <CategoryList rows={rows(false)} />
      </Card>
      {internos.length > 0 && (
        <Card className="p-4 md:p-6">
          <CardHeader>
            <CardTitle>Movimentos internos</CardTitle>
          </CardHeader>
          <p className="mb-2 text-xs text-[var(--color-text-muted)]">Transferências entre contas da empresa. Não contam para o resultado.</p>
          <CategoryList rows={internos} />
        </Card>
      )}
    </div>
  );
}
