import { Link } from "react-router-dom";
import { Card } from "@/components/ui/Card";
import { PageTitle, RequireData } from "@/components/finance/ui";
import { AgendaList } from "@/components/finance/AgendaList";
import { useFinanceData } from "@/finance/FinanceDataContext";

export function PersonalAgenda() {
  const { dataset } = useFinanceData();
  return (
    <RequireData contexto="pessoal">
      <div className="space-y-4">
        <PageTitle title="Agenda de pagamentos" sub="Manuais a pagar e automáticos para garantir saldo" />
        {dataset?.recorrentes.length ? (
          <AgendaList items={dataset.recorrentes} />
        ) : (
          <Card className="mx-auto max-w-md text-center text-sm">
            Sem pagamentos recorrentes. Importa o <code>financas.json</code> em{" "}
            <Link className="text-[var(--color-accent)]" to="/pessoal/dados">Dados</Link>.
          </Card>
        )}
      </div>
    </RequireData>
  );
}
