import { createContext, useCallback, useContext, useEffect, useMemo, useState, type ReactNode } from "react";
import { load, remove, save } from "./db";
import { detectFile, validate } from "@/personal/parse";
import type { PersonalDataset, ValidationIssue } from "@/personal/types";
import type { EmpresaDataset } from "@/empresa/types";
import { validateEmpresa } from "@/empresa/validate";

export type Contexto = "pessoal" | "empresa";

interface FinanceDataState {
  /** Personal dataset (null until imported). */
  dataset: PersonalDataset | null;
  empresa: EmpresaDataset | null;
  loading: boolean;
  issues: ValidationIssue[];
  empresaIssues: ValidationIssue[];
  /**
   * Imports pipeline files; each part present replaces the stored one.
   * With `esperado`, files of the other context are refused.
   */
  importFiles: (files: File[], esperado?: Contexto) => Promise<string[]>;
  clear: (which: Contexto) => Promise<void>;
}

const Ctx = createContext<FinanceDataState | null>(null);

const EMPTY: PersonalDataset = { meses: [], operacoes: [], recorrentes: [], importedAt: "", ficheiros: [] };
const byK = <T extends { k: string }>(a: T[]) => [...a].sort((x, y) => x.k.localeCompare(y.k));

export function FinanceDataProvider({ children }: { children: ReactNode }) {
  const [dataset, setDataset] = useState<PersonalDataset | null>(null);
  const [empresa, setEmpresa] = useState<EmpresaDataset | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    Promise.all([load<PersonalDataset>("current"), load<EmpresaDataset>("empresa")])
      .then(([p, e]) => {
        setDataset(p ?? null);
        setEmpresa(e ?? null);
      })
      .catch(() => undefined)
      .finally(() => setLoading(false));
  }, []);

  const importFiles = useCallback(
    async (files: File[], esperado?: Contexto) => {
      const now = new Date().toISOString();
      let pessoal: PersonalDataset | null = null;
      let emp: EmpresaDataset | null = null;
      const touchP = () => (pessoal ??= { ...(dataset ?? EMPTY), ficheiros: [] });
      const log: string[] = [];
      for (const f of files) {
        const part = detectFile(f.name, await f.text());
        const ctx: Contexto | "ambos" = part.kind === "empresa" ? "empresa" : part.kind === "financas" ? "ambos" : "pessoal";
        if (esperado && ctx !== "ambos" && ctx !== esperado)
          throw new Error(`${f.name} é um ficheiro ${ctx === "empresa" ? "da empresa" : "pessoal"}. Importa-o no cartão ${ctx === "empresa" ? "Empresa" : "Pessoal"}.`);
        if (part.kind === "empresa") {
          emp = { ...part.empresa, meses: byK(part.empresa.meses), importedAt: now };
          log.push(`Empresa: ${emp.meses.length} meses, ${emp.transacoes.length} lançamentos, ${emp.agenda.length} compromissos`);
        } else if (part.kind === "financas") {
          if (part.pessoal) {
            const p = touchP();
            if (part.pessoal.meses) p.meses = byK(part.pessoal.meses);
            if (part.pessoal.operacoes) p.operacoes = part.pessoal.operacoes;
            if (part.pessoal.recorrentes) p.recorrentes = part.pessoal.recorrentes;
            log.push(`Pessoal: ${p.meses.length} meses, ${p.operacoes.length} operações, ${p.recorrentes.length} recorrentes`);
          }
          if (part.empresa) {
            emp = { ...part.empresa, meses: byK(part.empresa.meses), importedAt: now };
            log.push(`Empresa: ${emp.meses.length} meses, ${emp.transacoes.length} lançamentos, ${emp.agenda.length} compromissos`);
          }
        } else if (part.kind === "meses") {
          touchP().meses = byK(part.meses);
          log.push(`${f.name}: ${part.meses.length} meses`);
        } else if (part.kind === "operacoes") {
          touchP().operacoes = part.operacoes;
          log.push(`${f.name}: ${part.operacoes.length} operações`);
        } else if (part.kind === "recorrentes") {
          touchP().recorrentes = part.recorrentes;
          log.push(`${f.name}: ${part.recorrentes.length} pagamentos recorrentes`);
        } else {
          const p = touchP();
          const d = part.dataset;
          if (d.meses) p.meses = byK(d.meses);
          if (d.operacoes) p.operacoes = d.operacoes;
          if (d.recorrentes) p.recorrentes = d.recorrentes;
          log.push(`${f.name}: ${p.meses.length} meses, ${p.operacoes.length} operações, ${p.recorrentes.length} recorrentes`);
        }
        if (pessoal) (pessoal as PersonalDataset).ficheiros.push(f.name);
      }
      if (pessoal) {
        (pessoal as PersonalDataset).importedAt = now;
        await save("current", pessoal);
        setDataset(pessoal);
      }
      if (emp) {
        await save("empresa", emp);
        setEmpresa(emp);
      }
      return log;
    },
    [dataset],
  );

  const clear = useCallback(async (which: Contexto) => {
    if (which === "pessoal") {
      await remove("current");
      setDataset(null);
    } else {
      await remove("empresa");
      setEmpresa(null);
    }
  }, []);

  const issues = useMemo(() => (dataset ? validate(dataset) : []), [dataset]);
  const empresaIssues = useMemo(() => (empresa ? validateEmpresa(empresa) : []), [empresa]);

  const value = useMemo(
    () => ({ dataset, empresa, loading, issues, empresaIssues, importFiles, clear }),
    [dataset, empresa, loading, issues, empresaIssues, importFiles, clear],
  );
  return <Ctx.Provider value={value}>{children}</Ctx.Provider>;
}

// eslint-disable-next-line react-refresh/only-export-components
export function useFinanceData(): FinanceDataState {
  const v = useContext(Ctx);
  if (!v) throw new Error("useFinanceData must be used inside FinanceDataProvider");
  return v;
}
