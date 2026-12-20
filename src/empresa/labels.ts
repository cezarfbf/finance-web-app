import { TONE } from "@/finance/format";
import type { Natureza } from "./types";

export const NATUREZAS: { id: Natureza; label: string; tone: string }[] = [
  { id: "receita", label: "Receita", tone: TONE.receita },
  { id: "operacional", label: "Operacional", tone: TONE.operacional },
  { id: "impostos", label: "Impostos", tone: TONE.impostos },
  { id: "retirada", label: "Retiradas", tone: TONE.retirada },
  { id: "financiamento", label: "Financiamento", tone: TONE.financiamento },
  { id: "interno", label: "Movimentos internos", tone: TONE.interno },
];

export const natureza = (id: Natureza) => NATUREZAS.find((n) => n.id === id)!;
export const ordemNatureza = (id: Natureza) => NATUREZAS.findIndex((n) => n.id === id);
