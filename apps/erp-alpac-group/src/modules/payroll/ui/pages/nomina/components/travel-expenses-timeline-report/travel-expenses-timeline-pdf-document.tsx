import type { TravelExpenseTimelineItem } from "@app/modules/payroll/domain/ApiContract/Responses/payroll-responses/get-payroll-reports";
import {
  formatIsoDateToDmy,
  formatMoneyNi,
} from "@app/modules/payroll/ui/pages/nomina/utils/payroll-tabular-report.utils";
import {
  TabularPayrollPdfDocument,
  type TabularPdfColumn,
} from "@app/modules/payroll/ui/pages/nomina/utils/tabular-payroll-pdf-document";

export type TravelExpensesTimelinePdfDocumentProps = {
  rows: TravelExpenseTimelineItem[];
  branchName: string;
  startDate: string;
  endDate: string;
  logoUrl?: string | null;
};

const COLUMNS: readonly TabularPdfColumn<TravelExpenseTimelineItem>[] = [
  {
    key: "period",
    label: "Período",
    flexGrow: 1.4,
    value: (r) =>
      `${formatIsoDateToDmy(r.start_date)} - ${formatIsoDateToDmy(r.end_date)}`,
  },
  {
    key: "code",
    label: "Código",
    flexGrow: 0.7,
    value: (r) => r.collaborator_code || "—",
  },
  {
    key: "name",
    label: "Colaborador",
    flexGrow: 2.0,
    value: (r) => r.collaborator_full_name || "—",
  },
  {
    key: "days",
    label: "Días",
    flexGrow: 0.6,
    align: "right",
    value: (r) => String(r.paid_days ?? 0),
  },
  {
    key: "transport",
    label: "Transporte",
    flexGrow: 1.0,
    align: "right",
    value: (r) => formatMoneyNi(r.transport),
  },
  {
    key: "feeding",
    label: "Alimentación",
    flexGrow: 1.0,
    align: "right",
    value: (r) => formatMoneyNi(r.feeding),
  },
  {
    key: "lodging",
    label: "Hospedaje",
    flexGrow: 1.0,
    align: "right",
    value: (r) => formatMoneyNi(r.lodging),
  },
  {
    key: "totalPaid",
    label: "Total Pagado",
    flexGrow: 1.0,
    align: "right",
    value: (r) => formatMoneyNi(r.total_paid),
  },
];

export function TravelExpensesTimelinePdfDocument({
  rows,
  branchName,
  startDate,
  endDate,
  logoUrl,
}: TravelExpensesTimelinePdfDocumentProps) {
  const totalDays = rows.reduce((sum, r) => sum + (r.paid_days ?? 0), 0);
  const totalTransport = rows.reduce((sum, r) => sum + r.transport, 0);
  const totalFeeding = rows.reduce((sum, r) => sum + r.feeding, 0);
  const totalLodging = rows.reduce((sum, r) => sum + r.lodging, 0);
  const totalPaid = rows.reduce((sum, r) => sum + r.total_paid, 0);

  return (
    <TabularPayrollPdfDocument
      title="Línea de Tiempo de Viáticos"
      branchName={branchName}
      periodLabel={`Rango: ${formatIsoDateToDmy(startDate)} al ${formatIsoDateToDmy(endDate)}`}
      logoUrl={logoUrl}
      emptyMessage="No se encontraron pagos de viáticos en el rango de fechas seleccionado."
      columns={COLUMNS}
      rows={rows}
      getRowKey={(r, i) => `${r.payroll_id}-${r.collaborator_code}-${i}`}
      totals={{
        label: `TOTAL (${rows.length} registros)`,
        spanCount: 3,
        values: {
          3: String(totalDays),
          4: formatMoneyNi(totalTransport),
          5: formatMoneyNi(totalFeeding),
          6: formatMoneyNi(totalLodging),
          7: formatMoneyNi(totalPaid),
        },
      }}
    />
  );
}
