/** Origin of an expense: Portugal (Revolut), Brazil (Nubank/BB) or company card. */
export type Origem = "PT" | "BR" | "EMP";

/** One expense category inside a month (shape of dados_dashboard.json). */
export interface CategoriaMes {
  /** Total in EUR. */
  t: number;
  /** Number of operations. */
  n: number;
  pt: number;
  br: number;
  emp?: number;
  /** Decoded items: [description, value EUR, origin]. */
  i: [string, number, Origem][] | null;
}

/** One month of dados_dashboard.json — the single source of truth. */
export interface MesDashboard {
  /** "2026-11" */
  k: string;
  /** "Nov" */
  nome: string;
  /** EUR/BRL monthly ECB average used for the month. */
  taxa: number;
  brl: number;
  despesa_pt: number;
  despesa_br: number;
  despesa_emp?: number;
  despesa: number;
  receita: number;
  rec: Record<string, number>;
  cats: Record<string, CategoriaMes>;
  despesa_curada?: boolean;
  despesa_incompleta?: boolean;
  cats_br_only?: boolean;
}

/** One row of operacoes_consolidadas.csv. */
export interface Operacao {
  data: string;
  mes: string;
  fluxo: "despesa" | "receita";
  origem: string;
  categoria: string;
  descricao: string;
  valorEur: number;
  valorOriginal: number;
  moeda: string;
  taxa: string;
  fonte: string;
  confianca: string;
}

/** One row of pagamentos_recorrentes.csv. */
export interface Recorrente {
  pagamento: string;
  valor: string;
  moeda: string;
  /** Day of month, or -1 for "último dia". */
  dia: number;
  janela: string;
  frequencia: string;
  modo: string;
  meio: string;
  observados: string;
  observacao: string;
}

export interface PersonalDataset {
  meses: MesDashboard[];
  operacoes: Operacao[];
  recorrentes: Recorrente[];
  importedAt: string;
  ficheiros: string[];
}

export interface ValidationIssue {
  mes: string;
  detalhe: string;
}
