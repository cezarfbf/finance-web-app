import { createContext, useCallback, useContext, useEffect, useMemo, useState, type ReactNode } from "react";
import { clearDataset, loadDataset, saveDataset } from "./db";
import { detectFile, validate } from "./parse";
import type { PersonalDataset, ValidationIssue } from "./types";

interface PersonalDataState {
  dataset: PersonalDataset | null;
  loading: boolean;
  issues: ValidationIssue[];
  /** Imports one or more pipeline files; parts present replace the stored ones. */
  importFiles: (files: File[]) => Promise<string[]>;
  clear: () => Promise<void>;
}

const Ctx = createContext<PersonalDataState | null>(null);

const EMPTY: PersonalDataset = { meses: [], operacoes: [], recorrentes: [], importedAt: "", ficheiros: [] };

export function PersonalDataProvider({ children }: { children: ReactNode }) {
  const [dataset, setDataset] = useState<PersonalDataset | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    loadDataset()
      .then((d) => setDataset(d ?? null))
      .catch(() => setDataset(null))
      .finally(() => setLoading(false));
  }, []);

  const importFiles = useCallback(
    async (files: File[]) => {
      const next: PersonalDataset = { ...(dataset ?? EMPTY), ficheiros: [] };
      const log: string[] = [];
      for (const f of files) {
        const part = detectFile(f.name, await f.text());
        if (part.kind === "meses") {
          next.meses = [...part.meses].sort((a, b) => a.k.localeCompare(b.k));
          log.push(`${f.name}: ${part.meses.length} meses`);
        } else if (part.kind === "operacoes") {
          next.operacoes = part.operacoes;
          log.push(`${f.name}: ${part.operacoes.length} operações`);
        } else if (part.kind === "recorrentes") {
          next.recorrentes = part.recorrentes;
          log.push(`${f.name}: ${part.recorrentes.length} pagamentos recorrentes`);
        } else {
          const d = part.dataset;
          if (d.meses) next.meses = [...d.meses].sort((a, b) => a.k.localeCompare(b.k));
          if (d.operacoes) next.operacoes = d.operacoes;
          if (d.recorrentes) next.recorrentes = d.recorrentes;
          log.push(
            `${f.name}: ${next.meses.length} meses, ${next.operacoes.length} operações, ${next.recorrentes.length} recorrentes`,
          );
        }
        next.ficheiros.push(f.name);
      }
      next.importedAt = new Date().toISOString();
      await saveDataset(next);
      setDataset(next);
      return log;
    },
    [dataset],
  );

  const clear = useCallback(async () => {
    await clearDataset();
    setDataset(null);
  }, []);

  const issues = useMemo(() => (dataset ? validate(dataset) : []), [dataset]);

  const value = useMemo(
    () => ({ dataset, loading, issues, importFiles, clear }),
    [dataset, loading, issues, importFiles, clear],
  );
  return <Ctx.Provider value={value}>{children}</Ctx.Provider>;
}

// eslint-disable-next-line react-refresh/only-export-components
export function usePersonalData(): PersonalDataState {
  const v = useContext(Ctx);
  if (!v) throw new Error("usePersonalData must be used inside PersonalDataProvider");
  return v;
}
