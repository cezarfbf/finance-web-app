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

/** Colour tokens for finance views (CSS variables from index.css). */
export const TONE = {
  despesa: "var(--kpi-custos)",
  receita: "var(--kpi-receita)",
  pt: "var(--kpi-retiradas)",
  br: "var(--kpi-iva-pago)",
  emp: "var(--kpi-pessoais)",
  operacional: "var(--kpi-custos)",
  impostos: "var(--kpi-iva-apurado)",
  retirada: "var(--kpi-retiradas)",
  financiamento: "var(--kpi-pessoais)",
  interno: "var(--kpi-ignorar)",
  fixo: "var(--fin-fixo)",
};

/** "janeiro a novembro 2026" for a list of months ordered by k. */
export function periodo(meses: { k: string }[]): string {
  if (!meses.length) return "";
  return `${mesLongo(meses[0].k).split(" ")[0]} a ${mesLongo(meses[meses.length - 1].k)}`;
}

/** "Novembro 2026" */
export const mesTitulo = (k: string) => mesLongo(k).replace(/^./, (c) => c.toUpperCase());

/** Signed amount without decimals ("+5 812 €"). */
export const signed0 = (v: number) => (v > 0 ? "+" : v < 0 ? "−" : "") + EUR0.format(Math.abs(v));

/** "R$ 1.234,56" */
export const brl = (v: number) => "R$ " + v.toLocaleString("pt-PT", { minimumFractionDigits: 2, maximumFractionDigits: 2 });

/** Whole percent of a total ("12%"), "—" when the total is zero. */
export const pct = (v: number, total: number) => (total ? `${((v / total) * 100).toFixed(0)}%` : "—");
