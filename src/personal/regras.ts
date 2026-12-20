import type { MesDashboard } from "./types";
import { TONE } from "@/finance/format";

/** Fixed monthly expenses (same set as dashboard_pessoal.html). */
export const FIXO = new Set(["Ajuda familiar", "Comunicações", "Doação", "Empréstimo", "Energia", "Ginásio", "Jiu-jitsu", "Renda", "Seguro", "Streams", "Água"]);
/** Generic categories that still need categorising. */
export const GENERICA = new Set(["Transferências", "(por categorizar)"]);

export const corDespesa = (nome: string) => (FIXO.has(nome) ? TONE.fixo : TONE.despesa);
export const corReceita = (nome: string) =>
  nome.includes("alimentação") || nome.includes("FGTS") ? TONE.br : nome.includes("empresa") ? TONE.emp : TONE.receita;

/** Hero figures: averages over complete months, accumulated balance over all months. */
export function resumoPessoal(meses: MesDashboard[]) {
  const fech = meses.filter((m) => !m.despesa_incompleta);
  const n = Math.max(1, fech.length);
  return {
    receitaMedia: fech.reduce((a, m) => a + m.receita, 0) / n,
    despesaMedia: fech.reduce((a, m) => a + m.despesa, 0) / n,
    saldoAcumulado: meses.reduce((a, m) => a + m.receita - m.despesa, 0),
    empresaTotal: meses.reduce((a, m) => a + (m.despesa_emp ?? 0), 0),
  };
}

/** "Média por categoria": PT over curated months, BR + empresa over complete months. */
export function mediaPorCategoria(meses: MesDashboard[]) {
  const cur = meses.filter((m) => m.despesa_curada);
  const compl = meses.filter((m) => !m.despesa_incompleta);
  const tot = new Map<string, number>();
  for (const m of cur) for (const [k, c] of Object.entries(m.cats)) tot.set(k, (tot.get(k) ?? 0) + c.pt / cur.length);
  for (const m of compl) for (const [k, c] of Object.entries(m.cats)) tot.set(k, (tot.get(k) ?? 0) + (c.br + (c.emp ?? 0)) / compl.length);
  const linhas = [...tot.entries()].filter(([, v]) => v > 0).sort((a, b) => b[1] - a[1]);
  const soma = linhas.reduce((a, [, v]) => a + v, 0);
  const fixo = linhas.filter(([k]) => FIXO.has(k)).reduce((a, [, v]) => a + v, 0);
  return { linhas, soma, fixo, curados: cur.length, completos: compl.length };
}
