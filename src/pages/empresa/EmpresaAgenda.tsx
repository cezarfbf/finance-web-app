import { PageTitle, RequireData } from "@/components/finance/ui";
import { AgendaList } from "@/components/finance/AgendaList";
import { useFinanceData } from "@/finance/FinanceDataContext";

export function EmpresaAgenda() {
  const { empresa } = useFinanceData();
  return (
    <RequireData contexto="empresa">
      <div className="space-y-4">
        <PageTitle title="Agenda da empresa" sub="Compromissos mensais e calendário fiscal" />
        <AgendaList items={empresa?.agenda ?? []} />
      </div>
    </RequireData>
  );
}
