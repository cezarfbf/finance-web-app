import { useRef, useState } from "react";
import { ShieldCheck, Trash2, Upload } from "lucide-react";
import { Card, CardHeader, CardTitle } from "@/components/ui/Card";
import { usePersonalData } from "@/personal/PersonalDataContext";
import { PageTitle } from "./shared";

export function PersonalImport() {
  const { dataset, issues, importFiles, clear } = usePersonalData();
  const input = useRef<HTMLInputElement>(null);
  const [log, setLog] = useState<string[]>([]);
  const [erro, setErro] = useState<string | null>(null);
  const [busy, setBusy] = useState(false);

  const onFiles = async (list: FileList | null) => {
    if (!list?.length) return;
    setBusy(true);
    setErro(null);
    try {
      setLog(await importFiles([...list]));
    } catch (e) {
      setErro(e instanceof Error ? e.message : String(e));
    } finally {
      setBusy(false);
      if (input.current) input.current.value = "";
    }
  };

  return (
    <div className="space-y-4">
      <PageTitle title="Dados" sub="Importar os ficheiros do fecho do mês" />
      <Card
        className="border-dashed p-6 text-center"
        onDragOver={(e) => e.preventDefault()}
        onDrop={(e) => {
          e.preventDefault();
          void onFiles(e.dataTransfer.files);
        }}
      >
        <Upload className="mx-auto mb-2 text-[var(--color-accent)]" size={26} />
        <p className="text-sm">
          <code>financas_pessoal.json</code> (pacote do fecho do mês)
        </p>
        <p className="mt-1 text-xs text-[var(--color-text-muted)]">
          Também aceita os ficheiros soltos: <code>dados_dashboard.json</code>, <code>operacoes_consolidadas.csv</code> e{" "}
          <code>pagamentos_recorrentes.csv</code>. Cada importação substitui a versão anterior.
        </p>
        <button
          type="button"
          disabled={busy}
          onClick={() => input.current?.click()}
          className="mt-4 rounded-xl bg-[var(--color-accent)] px-4 py-2 text-sm font-semibold text-[var(--color-bg)] disabled:opacity-50"
        >
          {busy ? "A importar…" : "Escolher ficheiros"}
        </button>
        <input ref={input} type="file" multiple accept=".json,.csv,application/json,text/csv" hidden onChange={(e) => void onFiles(e.target.files)} />
        {log.length > 0 && <ul className="mt-3 text-xs text-[var(--kpi-receita)]">{log.map((l) => <li key={l}>{l}</li>)}</ul>}
        {erro && <p className="mt-3 text-xs text-[var(--kpi-custos)]">{erro}</p>}
      </Card>

      {dataset && (
        <Card className="p-4 md:p-6">
          <CardHeader>
            <CardTitle>Neste dispositivo</CardTitle>
            <button type="button" onClick={() => { if (confirm("Apagar os dados pessoais deste browser?")) void clear(); }} className="flex items-center gap-1 text-xs text-[var(--kpi-custos)]">
              <Trash2 size={14} /> Apagar
            </button>
          </CardHeader>
          <ul className="space-y-1 text-sm">
            <li>{dataset.meses.length} meses{dataset.meses.length ? ` (${dataset.meses[0].k} a ${dataset.meses[dataset.meses.length - 1].k})` : ""}</li>
            <li>{dataset.operacoes.length} operações</li>
            <li>{dataset.recorrentes.length} pagamentos recorrentes</li>
            <li className="text-xs text-[var(--color-text-muted)]">Importado em {new Date(dataset.importedAt).toLocaleString("pt-PT")}</li>
          </ul>
          <div className="mt-4 text-sm">
            {issues.length === 0 ? (
              <p className="text-[var(--kpi-receita)]">Validação OK: CSV = JSON e PT + BR + Empresa = despesa em todos os meses.</p>
            ) : (
              <>
                <p className="text-[var(--kpi-iva-apurado)]">{issues.length} divergências:</p>
                <ul className="mt-1 max-h-48 overflow-auto text-xs text-[var(--color-text-muted)]">
                  {issues.map((i, n) => <li key={n}>{i.mes}: {i.detalhe}</li>)}
                </ul>
              </>
            )}
          </div>
        </Card>
      )}

      <p className="flex items-start gap-2 text-xs text-[var(--color-text-muted)]">
        <ShieldCheck size={14} className="mt-0.5 shrink-0" />
        Os dados ficam guardados só neste browser (IndexedDB). Não são enviados para nenhum servidor nem fazem parte do código da app.
      </p>
    </div>
  );
}
