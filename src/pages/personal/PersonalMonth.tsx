import { useMemo, useState } from "react";
import { Link, Navigate, useParams } from "react-router-dom";
import { ChevronDown, ChevronLeft, ChevronRight } from "lucide-react";
import { Card, CardHeader, CardTitle } from "@/components/ui/Card";
import { cn } from "@/lib/utils";
import { usePersonalData } from "@/personal/PersonalDataContext";
import { eur, mesLongo, signed, TONE } from "@/personal/format";
import { PageTitle, RequireDataset, Stat } from "./shared";

export function PersonalMonth() {
  return (
    <RequireDataset>
      <Month />
    </RequireDataset>
  );
}

function Month() {
  const { k } = useParams();
  const { dataset } = usePersonalData();
  const meses = dataset!.meses;
  const idx = meses.findIndex((m) => m.k === k);
  const [aberta, setAberta] = useState<string | null>(null);
  const m = meses[idx];
  const ops = useMemo(
    () => dataset!.operacoes.filter((o) => o.mes === k),
    [dataset, k],
  );
  if (!m) return <Navigate to={`/pessoal/mes/${meses[meses.length - 1].k}`} replace />;

  const saldo = m.receita - m.despesa;
  const prev = meses[idx - 1];
  const next = meses[idx + 1];
  const cats = Object.entries(m.cats).sort((a, b) => b[1].t - a[1].t);
  const rec = Object.entries(m.rec).sort((a, b) => b[1] - a[1]);

  return (
    <div className="space-y-4">
      <PageTitle
        title={mesLongo(m.k).replace(/^./, (c) => c.toUpperCase())}
        sub={`Câmbio EUR/BRL ${m.taxa}${m.despesa_incompleta ? " · incompleto" : ""}`}
        right={
          <div className="flex gap-1">
            <NavBtn to={prev && `/pessoal/mes/${prev.k}`} label="Mês anterior"><ChevronLeft size={18} /></NavBtn>
            <NavBtn to={next && `/pessoal/mes/${next.k}`} label="Mês seguinte"><ChevronRight size={18} /></NavBtn>
          </div>
        }
      />

      <div className="grid grid-cols-2 gap-3 md:grid-cols-4">
        <Stat label="Despesa" value={eur(m.despesa)} tone={TONE.despesa} />
        <Stat label="Receita" value={eur(m.receita)} tone={TONE.receita} />
        <Stat label="Saldo" value={signed(saldo)} tone={saldo >= 0 ? TONE.receita : TONE.despesa} />
        <Card className="p-4 md:p-5">
          <div className="text-[0.7rem] uppercase tracking-wide text-[var(--color-text-muted)]">Origem</div>
          <OriginBar pt={m.despesa_pt} br={m.despesa_br} emp={m.despesa_emp ?? 0} />
        </Card>
      </div>

      <div className="grid gap-4 md:grid-cols-[2fr_1fr]">
        <Card className="p-4 md:p-6">
          <CardHeader>
            <CardTitle>Despesas por categoria</CardTitle>
          </CardHeader>
          <ul className="divide-y divide-[var(--color-border-soft)]">
            {cats.map(([nome, c]) => {
              const itens = c.i ?? [];
              const opsCat = ops.filter((o) => o.fluxo === "despesa" && o.categoria === nome);
              const temDetalhe = itens.length > 0 || opsCat.length > 0;
              const open = aberta === nome;
              return (
                <li key={nome} className="py-2">
                  <button
                    type="button"
                    disabled={!temDetalhe}
                    onClick={() => setAberta(open ? null : nome)}
                    className="flex w-full items-center justify-between gap-2 text-left text-sm"
                  >
                    <span className="flex min-w-0 items-center gap-1.5">
                      <ChevronDown size={14} className={cn("shrink-0 transition-transform", !temDetalhe && "opacity-0", open && "rotate-180")} />
                      <span className="truncate">{nome}</span>
                      <span className="text-xs text-[var(--color-text-muted)]">{c.n}</span>
                    </span>
                    <span className="flex items-center gap-2 tabular-nums">
                      <OriginDots pt={c.pt} br={c.br} emp={c.emp ?? 0} />
                      {eur(c.t)}
                    </span>
                  </button>
                  {open && (
                    <ul className="mt-2 space-y-1 rounded-xl bg-[var(--color-inset)] p-3 text-xs">
                      {(opsCat.length ? opsCat.map((o) => [o.descricao, o.valorEur, o.origem, o.data, o.confianca] as const) : itens.map(([d, v, or]) => [d, v, or, "", ""] as const)).map(
                        ([d, v, or, data, conf], i) => (
                          <li key={i} className="flex justify-between gap-3">
                            <span className="min-w-0">
                              <span className="text-[var(--color-text-muted)]">{data ? `${data.slice(8, 10)}/${data.slice(5, 7)} · ` : ""}{or}</span>{" "}
                              {d}
                              {conf && conf !== "confirmado" ? <span className="ml-1 text-[var(--kpi-iva-apurado)]">({conf})</span> : null}
                            </span>
                            <span className="shrink-0 tabular-nums">{eur(v)}</span>
                          </li>
                        ),
                      )}
                    </ul>
                  )}
                </li>
              );
            })}
          </ul>
        </Card>

        <Card className="h-fit p-4 md:p-6">
          <CardHeader>
            <CardTitle>Receitas</CardTitle>
          </CardHeader>
          <ul className="space-y-2 text-sm">
            {rec.map(([nome, v]) => (
              <li key={nome} className="flex justify-between gap-2">
                <span>{nome}</span>
                <span className="tabular-nums" style={{ color: TONE.receita }}>{eur(v)}</span>
              </li>
            ))}
          </ul>
        </Card>
      </div>
    </div>
  );
}

function NavBtn({ to, label, children }: { to?: string; label: string; children: React.ReactNode }) {
  const cls = "flex h-9 w-9 items-center justify-center rounded-xl border border-[var(--color-border)] bg-[var(--color-surface)]";
  if (!to) return <span className={cn(cls, "opacity-30")}>{children}</span>;
  return <Link to={to} title={label} className={cls}>{children}</Link>;
}

function OriginBar({ pt, br, emp }: { pt: number; br: number; emp: number }) {
  const t = pt + br + emp || 1;
  return (
    <div className="mt-2">
      <div className="flex h-2 overflow-hidden rounded-full">
        <div style={{ width: `${(pt / t) * 100}%`, background: TONE.pt }} />
        <div style={{ width: `${(br / t) * 100}%`, background: TONE.br }} />
        <div style={{ width: `${(emp / t) * 100}%`, background: TONE.emp }} />
      </div>
      <div className="mt-1.5 flex flex-wrap gap-x-2 text-[11px] text-[var(--color-text-muted)]">
        <span>PT {Math.round(pt)}</span><span>BR {Math.round(br)}</span><span>Empresa {Math.round(emp)}</span>
      </div>
    </div>
  );
}

function OriginDots({ pt, br, emp }: { pt: number; br: number; emp: number }) {
  return (
    <span className="flex gap-0.5">
      {pt > 0 && <i className="h-1.5 w-1.5 rounded-full" style={{ background: TONE.pt }} title="Portugal" />}
      {br > 0 && <i className="h-1.5 w-1.5 rounded-full" style={{ background: TONE.br }} title="Brasil" />}
      {emp > 0 && <i className="h-1.5 w-1.5 rounded-full" style={{ background: TONE.emp }} title="Pago pela empresa" />}
    </span>
  );
}
