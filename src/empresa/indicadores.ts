import type { EmpresaDataset, MesEmpresa, MesPrevisto } from "./types";

/** Category excluded from "impostos + operacional (sem Vortal)" — contract ending. */
export const VORTAL = "Vortal / Simplifae";

export const despesas = (m: { operacional: number; impostos: number; retirada: number }) => m.operacional + m.impostos + m.retirada;

type Linha = Pick<MesPrevisto, "receita" | "operacional" | "impostos" | "retirada" | "resultado">;
const soma = (xs: Linha[]) =>
  xs.reduce(
    (a, m) => ({
      receita: a.receita + m.receita,
      operacional: a.operacional + m.operacional,
      impostos: a.impostos + m.impostos,
      retirada: a.retirada + m.retirada,
      resultado: a.resultado + m.resultado,
    }),
    { receita: 0, operacional: 0, impostos: 0, retirada: 0, resultado: 0 },
  );

/** Realised KPIs and year forecast, same definitions as the company dashboard. */
export function indicadores(e: EmpresaDataset) {
  const meses: MesEmpresa[] = e.meses;
  const prev = e.projecao?.meses ?? [];
  const r = soma(meses);
  const p = soma(prev);
  const ano = soma([r, p]);
  const vortalReal = meses.reduce((a, m) => a + (m.cats[VORTAL]?.t ?? 0), 0);
  const vortalPrev = e.projecao?.base.find((b) => b.categoria === VORTAL)?.total ?? 0;
  const n = meses.length;
  const desp = despesas(r);
  return {
    n,
    real: { ...r, despesas: desp },
    ano: { ...ano, despesas: despesas(ano) },
    temProjecao: prev.length > 0,
    mediaReceita: r.receita / n,
    burn: desp / n,
    margem: r.receita ? r.resultado / r.receita : 0,
    margemAno: ano.receita ? ano.resultado / ano.receita : 0,
    pctRetiradas: r.receita ? r.retirada / r.receita : 0,
    cargaFiscal: r.receita ? r.impostos / r.receita : 0,
    impOpSemVortal: r.receita ? (r.impostos + r.operacional - vortalReal) / r.receita : 0,
    impOpSemVortalAno: ano.receita ? (ano.impostos + ano.operacional - vortalReal - vortalPrev) / ano.receita : 0,
    lancamentos: e.transacoes.filter((t) => t.natureza !== "interno").length,
    internos: e.transacoes.filter((t) => t.natureza === "interno").length,
  };
}
