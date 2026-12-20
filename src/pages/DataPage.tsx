import { useRef, useState, type ReactNode } from "react";
import { ShieldCheck, Trash2, Upload } from "lucide-react";
import { Card, CardHeader, CardTitle } from "@/components/ui/Card";
import { PageTitle } from "@/components/finance/ui";
import { useFinanceData, type Contexto } from "@/finance/FinanceDataContext";
import { useContexto } from "@/finance/contexto";
import type { ValidationIssue } from "@/personal/types";

/** Shared import page (/pessoal/dados and /empresa/dados): one file per context. */
export function DataPage() {
  const { dataset, empresa, issues, empresaIssues, clear } = useFinanceData();
  const atual = useContexto();
  const fmtData = (iso: string) => (iso ? new Date(iso).toLocaleString("pt-PT") : "—");
  const cards = {
    pessoal: (
      <Estado
        key="pessoal"
        titulo="Pessoal"
        ficheiro="financas_pessoal.json"
        contexto="pessoal"
        vazio={!dataset}
        onClear={clear}
        issues={issues}
        linhas={
          dataset
            ? [
                `${dataset.meses.length} meses${dataset.meses.length ? ` (${dataset.meses[0].k} a ${dataset.meses[dataset.meses.length - 1].k})` : ""}`,
                `${dataset.operacoes.length} operações · ${dataset.recorrentes.length} pagamentos recorrentes`,
                `Importado em ${fmtData(dataset.importedAt)}`,
              ]
            : []
        }
        okTexto="CSV = JSON e PT + BR + Empresa = despesa em todos os meses."
      />
    ),
    empresa: (
      <Estado
        key="empresa"
        titulo="Empresa"
        ficheiro="financas_empresa.json"
        contexto="empresa"
        vazio={!empresa}
        onClear={clear}
        issues={empresaIssues}
        linhas={
          empresa
            ? [
                `${empresa.meses.length} meses${empresa.meses.length ? ` (${empresa.meses[0].k} a ${empresa.meses[empresa.meses.length - 1].k})` : ""}`,
                `${empresa.transacoes.length} lançamentos · ${empresa.agenda.length} compromissos${empresa.projecao ? ` · projeção até ${empresa.projecao.meses.at(-1)?.k ?? "—"}` : ""}`,
                `Importado em ${fmtData(empresa.importedAt)}`,
              ]
            : []
        }
        okTexto="Resultado, categorias e lançamentos batem em todos os meses."
      />
    ),
  };
  return (
    <div className="space-y-4">
      <PageTitle title="Dados" sub="Importar os ficheiros do fecho do mês" />
      <div className="grid gap-4 md:grid-cols-2">
        {atual === "pessoal" ? [cards.pessoal, cards.empresa] : [cards.empresa, cards.pessoal]}
      </div>
      <p className="flex items-start gap-2 text-xs text-[var(--color-text-muted)]">
        <ShieldCheck size={14} className="mt-0.5 shrink-0" />
        Os dados ficam guardados só neste browser (IndexedDB). Não são enviados para nenhum servidor nem fazem parte do código da app.
      </p>
    </div>
  );
}

function Estado({
  titulo,
  ficheiro,
  contexto,
  vazio,
  onClear,
  issues,
  linhas,
  okTexto,
}: {
  titulo: string;
  ficheiro: string;
  contexto: Contexto;
  vazio: boolean;
  onClear: (c: Contexto) => Promise<void>;
  issues: ValidationIssue[];
  linhas: string[];
  okTexto: ReactNode;
}) {
  const { importFiles } = useFinanceData();
  const input = useRef<HTMLInputElement>(null);
  const [log, setLog] = useState<string[]>([]);
  const [erro, setErro] = useState<string | null>(null);
  const [busy, setBusy] = useState(false);
  const onFiles = async (list: FileList | null) => {
    if (!list?.length) return;
    setBusy(true);
    setErro(null);
    setLog([]);
    try {
      setLog(await importFiles([...list], contexto));
    } catch (e) {
      setErro(e instanceof Error ? e.message : String(e));
    } finally {
      setBusy(false);
      if (input.current) input.current.value = "";
    }
  };
  return (
    <Card
      className="p-4 md:p-6"
      onDragOver={(e) => e.preventDefault()}
      onDrop={(e) => {
        e.preventDefault();
        void onFiles(e.dataTransfer.files);
      }}
    >
      <CardHeader>
        <CardTitle>{titulo}</CardTitle>
        {!vazio && (
          <button
            type="button"
            onClick={() => {
              if (confirm(`Apagar os dados ${contexto === "pessoal" ? "pessoais" : "da empresa"} deste browser?`)) void onClear(contexto);
            }}
            className="flex items-center gap-1 text-xs text-[var(--kpi-custos)]"
          >
            <Trash2 size={14} /> Apagar
          </button>
        )}
      </CardHeader>
      <div className="mb-4 rounded-xl border border-dashed border-[var(--color-border)] p-4 text-center">
        <Upload className="mx-auto mb-2 text-[var(--color-accent)]" size={22} />
        <p className="text-sm">
          <code>{ficheiro}</code>
        </p>
        <button
          type="button"
          disabled={busy}
          onClick={() => input.current?.click()}
          className="mt-3 rounded-xl bg-[var(--color-accent)] px-4 py-2 text-sm font-semibold text-[var(--color-bg)] disabled:opacity-50"
        >
          {busy ? "A importar…" : "Importar"}
        </button>
        <input ref={input} type="file" multiple accept=".json,.csv,application/json,text/csv" hidden onChange={(e) => void onFiles(e.target.files)} />
        {log.length > 0 && (
          <ul className="mt-2 text-xs text-[var(--kpi-receita)]">
            {log.map((l) => (
              <li key={l}>{l}</li>
            ))}
          </ul>
        )}
        {erro && <p className="mt-2 text-xs text-[var(--kpi-custos)]">{erro}</p>}
      </div>
      {vazio ? (
        <p className="text-sm text-[var(--color-text-muted)]">Sem dados neste dispositivo.</p>
      ) : (
        <>
          <ul className="space-y-1 text-sm">
            {linhas.map((l, i) => (
              <li key={l} className={i === linhas.length - 1 ? "text-xs text-[var(--color-text-muted)]" : undefined}>
                {l}
              </li>
            ))}
          </ul>
          <div className="mt-3 text-sm">
            {issues.length === 0 ? (
              <p className="text-[var(--kpi-receita)]">Validação OK: {okTexto}</p>
            ) : (
              <>
                <p className="text-[var(--kpi-iva-apurado)]">{issues.length} divergências:</p>
                <ul className="mt-1 max-h-48 overflow-auto text-xs text-[var(--color-text-muted)]">
                  {issues.map((i, n) => (
                    <li key={n}>
                      {i.mes}: {i.detalhe}
                    </li>
                  ))}
                </ul>
              </>
            )}
          </div>
        </>
      )}
    </Card>
  );
}
