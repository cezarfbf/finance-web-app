import type { ValidationIssue } from "@/personal/types";
import type { EmpresaDataset } from "./types";

const TOL = 0.011;

/** Company invariants: result formula, categories = natures, transactions = month totals. */
export function validateEmpresa(ds: Pick<EmpresaDataset, "meses" | "transacoes">): ValidationIssue[] {
  const issues: ValidationIssue[] = [];
  for (const m of ds.meses) {
    const res = m.receita - m.operacional - m.impostos - m.retirada;
    if (Math.abs(res - m.resultado) > TOL) issues.push({ mes: m.k, detalhe: `resultado ${m.resultado} ≠ ${res.toFixed(2)}` });
    for (const nat of ["receita", "operacional", "impostos", "retirada"] as const) {
      const cats = Object.values(m.cats).filter((c) => c.nat === nat).reduce((a, c) => a + c.t, 0);
      if (Math.abs(cats - Math.abs(m[nat])) > TOL) issues.push({ mes: m.k, detalhe: `categorias de ${nat} ≠ total` });
      const tx = ds.transacoes.filter((t) => t.mes === m.k && t.natureza === nat).reduce((a, t) => a + t.valor, 0);
      if (Math.abs(Math.abs(tx) - Math.abs(m[nat])) > TOL) issues.push({ mes: m.k, detalhe: `lançamentos de ${nat} ≠ total` });
    }
  }
  return issues;
}
