import type { Recorrente } from "@/personal/types";

/** Nature of a company movement (same classification as the company pipeline). */
export type Natureza = "receita" | "operacional" | "impostos" | "retirada" | "financiamento" | "interno";

export interface CategoriaEmpresa {
  /** Absolute total in EUR. */
  t: number;
  n: number;
  nat: Natureza;
}

/** One month of the company account (Vivid), aggregated by the generator. */
export interface MesEmpresa {
  k: string;
  receita: number;
  operacional: number;
  impostos: number;
  retirada: number;
  /** Loans received (positive), not revenue. */
  financiamento: number;
  /** Net internal movements (interest account / old account). */
  interno: number;
  /** receita − operacional − impostos − retirada */
  resultado: number;
  /** Main account balance at month end (from the statement). */
  saldo_conta: number;
  /** Interest account balance at month end. */
  saldo_juros: number;
  saldo_juros_estimado: boolean;
  cats: Record<string, CategoriaEmpresa>;
}

export interface TransacaoEmpresa {
  data: string;
  mes: string;
  natureza: Natureza;
  categoria: string;
  /** Signed EUR: positive in, negative out. */
  valor: number;
  saldo: number;
  descricao: string;
  tipo: string;
}

/** Projected month (same rules as the company dashboard). */
export interface MesPrevisto {
  k: string;
  receita: number;
  operacional: number;
  impostos: number;
  retirada: number;
  resultado: number;
}

/** One line of "Base da projeção". */
export interface BaseProjecao {
  categoria: string;
  natureza: Natureza;
  base: string;
  /** Unit value (median). */
  valor: number;
  vezes: number;
  total: number;
  meses_observados: number;
}

export interface ProjecaoEmpresa {
  meses: MesPrevisto[];
  base: BaseProjecao[];
  regras: string;
}

export interface EmpresaDataset {
  meses: MesEmpresa[];
  transacoes: TransacaoEmpresa[];
  agenda: Recorrente[];
  projecao?: ProjecaoEmpresa;
  importedAt: string;
}
