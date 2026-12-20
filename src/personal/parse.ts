import type { EmpresaDataset } from "@/empresa/types";
import type {
  MesDashboard,
  Operacao,
  PersonalDataset,
  Recorrente,
  ValidationIssue,
} from "./types";

/** Minimal RFC 4180 CSV parser (quotes, escaped quotes, CRLF, BOM). */
export function parseCsv(text: string): string[][] {
  const src = text.replace(/^\uFEFF/, "");
  const rows: string[][] = [];
  let row: string[] = [];
  let field = "";
  let quoted = false;
  for (let i = 0; i < src.length; i++) {
    const c = src[i];
    if (quoted) {
      if (c === '"') {
        if (src[i + 1] === '"') {
          field += '"';
          i++;
        } else quoted = false;
      } else field += c;
    } else if (c === '"') quoted = true;
    else if (c === ",") {
      row.push(field);
      field = "";
    } else if (c === "\n" || c === "\r") {
      if (c === "\r" && src[i + 1] === "\n") i++;
      row.push(field);
      if (row.some((f) => f !== "")) rows.push(row);
      row = [];
      field = "";
    } else field += c;
  }
  row.push(field);
  if (row.some((f) => f !== "")) rows.push(row);
  return rows;
}

function toNumber(v: string | undefined): number {
  if (!v) return 0;
  const n = Number(v.replace(",", "."));
  return Number.isFinite(n) ? n : 0;
}

function records(text: string): Record<string, string>[] {
  const [header, ...rows] = parseCsv(text);
  if (!header) return [];
  const keys = header.map((h) => h.trim());
  return rows.map((r) => Object.fromEntries(keys.map((k, i) => [k, r[i] ?? ""])));
}

export function parseOperacoes(text: string): Operacao[] {
  return records(text).map((r) => ({
    data: r.data,
    mes: r.mes,
    fluxo: r.fluxo === "receita" ? "receita" : "despesa",
    origem: r.origem,
    categoria: r.categoria,
    descricao: r.descricao,
    valorEur: toNumber(r.valor_eur),
    valorOriginal: toNumber(r.valor_original),
    moeda: r.moeda,
    taxa: r.taxa,
    fonte: r.fonte,
    confianca: r.confianca,
  }));
}

export function parseRecorrentes(text: string): Recorrente[] {
  return records(text).map((r) => {
    const diaRaw = (r["Dia provável"] ?? "").trim();
    return {
      pagamento: r.Pagamento,
      valor: r.Valor,
      moeda: r.Moeda,
      dia: /último/i.test(diaRaw) ? -1 : toNumber(diaRaw),
      janela: r["Janela observada"],
      frequencia: r["Frequência"],
      modo: r.Modo,
      meio: r.Meio,
      observados: r["Meses observados"],
      observacao: r["Observação"],
    };
  });
}

function isMesArray(v: unknown): v is MesDashboard[] {
  return (
    Array.isArray(v) &&
    v.length > 0 &&
    v.every((m) => m && typeof m === "object" && "k" in m && "cats" in m && "rec" in m)
  );
}

export type ImportedPart =
  | { kind: "meses"; meses: MesDashboard[] }
  | { kind: "operacoes"; operacoes: Operacao[] }
  | { kind: "recorrentes"; recorrentes: Recorrente[] }
  | { kind: "bundle"; dataset: Partial<PersonalDataset> }
  | { kind: "empresa"; empresa: Omit<EmpresaDataset, "importedAt"> }
  | {
      kind: "financas";
      pessoal?: Partial<PersonalDataset>;
      empresa?: Omit<EmpresaDataset, "importedAt">;
    };

/** Detects which pipeline file a text is, by content (not by name). */
export function detectFile(name: string, text: string): ImportedPart {
  const trimmed = text.replace(/^\uFEFF/, "").trimStart();
  if (trimmed.startsWith("[") || trimmed.startsWith("{")) {
    const json: unknown = JSON.parse(trimmed);
    if (isMesArray(json)) return { kind: "meses", meses: json };
    if (json && typeof json === "object" && "transacoes" in json) {
      const e = json as Omit<EmpresaDataset, "importedAt">;
      if (!Array.isArray(e.meses) || !Array.isArray(e.transacoes)) throw new Error(`${name}: ficheiro da empresa inválido.`);
      return { kind: "empresa", empresa: e };
    }
    if (json && typeof json === "object" && ("pessoal" in json || "empresa" in json)) {
      const d = json as { pessoal?: Partial<PersonalDataset>; empresa?: Omit<EmpresaDataset, "importedAt"> };
      if (d.pessoal && !isMesArray(d.pessoal.meses)) throw new Error(`${name}: secção "pessoal" inválida.`);
      if (d.empresa && !(Array.isArray(d.empresa.meses) && Array.isArray(d.empresa.transacoes)))
        throw new Error(`${name}: secção "empresa" inválida.`);
      return { kind: "financas", pessoal: d.pessoal, empresa: d.empresa };
    }
    if (json && typeof json === "object" && "meses" in json) {
      const d = json as Partial<PersonalDataset>;
      if (isMesArray(d.meses)) return { kind: "bundle", dataset: d };
    }
    throw new Error(`${name}: JSON não reconhecido (esperava financas_pessoal.json ou financas_empresa.json).`);
  }
  const header = parseCsv(trimmed.split(/\r?\n/, 1)[0])[0] ?? [];
  if (header.includes("fluxo") && header.includes("valor_eur"))
    return { kind: "operacoes", operacoes: parseOperacoes(text) };
  if (header.includes("Pagamento") && header.includes("Dia provável"))
    return { kind: "recorrentes", recorrentes: parseRecorrentes(text) };
  throw new Error(
    `${name}: CSV não reconhecido (esperava operacoes_consolidadas.csv ou pagamentos_recorrentes.csv).`,
  );
}

const TOL = 0.011;

/** Same invariants as the pipeline handoff: PT+BR+EMP = despesa, CSV = JSON. */
export function validate(ds: Pick<PersonalDataset, "meses" | "operacoes">): ValidationIssue[] {
  const issues: ValidationIssue[] = [];
  for (const m of ds.meses) {
    const soma = m.despesa_pt + m.despesa_br + (m.despesa_emp ?? 0);
    if (Math.abs(soma - m.despesa) > TOL)
      issues.push({ mes: m.k, detalhe: `PT+BR+EMP (${soma.toFixed(2)}) ≠ despesa (${m.despesa.toFixed(2)})` });
    const somaCats = Object.values(m.cats).reduce((a, c) => a + c.t, 0);
    if (Math.abs(somaCats - m.despesa) > TOL)
      issues.push({ mes: m.k, detalhe: `soma das categorias (${somaCats.toFixed(2)}) ≠ despesa` });
    const somaRec = Object.values(m.rec).reduce((a, v) => a + v, 0);
    if (Math.abs(somaRec - m.receita) > TOL)
      issues.push({ mes: m.k, detalhe: `soma das receitas (${somaRec.toFixed(2)}) ≠ receita` });
  }
  if (ds.operacoes.length) {
    const acc = new Map<string, number>();
    for (const o of ds.operacoes) {
      const key = `${o.mes}|${o.fluxo}|${o.categoria}`;
      acc.set(key, (acc.get(key) ?? 0) + o.valorEur);
    }
    for (const m of ds.meses) {
      for (const [cat, c] of Object.entries(m.cats)) {
        const v = acc.get(`${m.k}|despesa|${cat}`) ?? 0;
        if (Math.abs(v - c.t) > TOL)
          issues.push({ mes: m.k, detalhe: `CSV ${cat}: ${v.toFixed(2)} ≠ JSON ${c.t.toFixed(2)}` });
      }
      for (const [cat, val] of Object.entries(m.rec)) {
        const v = acc.get(`${m.k}|receita|${cat}`) ?? 0;
        if (Math.abs(v - val) > TOL)
          issues.push({ mes: m.k, detalhe: `CSV receita ${cat}: ${v.toFixed(2)} ≠ JSON ${val.toFixed(2)}` });
      }
    }
  }
  return issues;
}
