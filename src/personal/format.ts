const EUR0 = new Intl.NumberFormat("pt-PT", { style: "currency", currency: "EUR", maximumFractionDigits: 0 });
const EUR2 = new Intl.NumberFormat("pt-PT", { style: "currency", currency: "EUR", minimumFractionDigits: 2, maximumFractionDigits: 2 });

export const eur = (v: number) => EUR2.format(v);
export const eur0 = (v: number) => EUR0.format(v);
export const signed = (v: number) => (v > 0 ? "+" : v < 0 ? "−" : "") + EUR2.format(Math.abs(v));

const MESES = ["janeiro", "fevereiro", "março", "abril", "maio", "junho", "julho", "agosto", "setembro", "outubro", "novembro", "dezembro"];
/** "2026-11" → "novembro 2026" */
export function mesLongo(k: string): string {
  const [y, m] = k.split("-").map(Number);
  return `${MESES[m - 1] ?? k} ${y}`;
}
export const mesCurto = (k: string) => mesLongo(k).slice(0, 3);

/** Colour tokens for personal views. */
export const TONE = {
  despesa: "var(--kpi-custos)",
  receita: "var(--kpi-receita)",
  pt: "var(--kpi-retiradas)",
  br: "var(--kpi-iva-pago)",
  emp: "var(--kpi-pessoais)",
};
