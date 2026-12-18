import type { JudicialSeizureReportItem } from "@app/modules/payroll/domain/ApiContract/Responses/payroll-responses/get-payroll-reports";
import {
  buildPeriodSubtitle,
  formatMoneyNi,
  formatPaymentStatusLabel,
} from "@app/modules/payroll/ui/pages/nomina/utils/payroll-tabular-report.utils";
import {
  TabularPayrollPdfDocument,
  type TabularPdfColumn,
} from "@app/modules/payroll/ui/pages/nomina/utils/tabular-payroll-pdf-document";

export type JudicialSeizuresPdfDocumentProps = {
  rows: JudicialSeizureReportItem[];
  branchName: string;
  startDate?: string;
  endDate?: string;
  logoUrl?: string | null;
};

const COLUMNS: readonly TabularPdfColumn<JudicialSeizureReportItem>[] = [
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
    key: "description",
    label: "Descripción",
    flexGrow: 1.6,
    value: (r) => r.description || "—",
  },
  {
    key: "percentage",
    label: "%",
    flexGrow: 0.5,
    align: "right",
    value: (r) => (r.percentage != null ? `${r.percentage}%` : "—"),
  },
  {
    key: "deducted",
    label: "Deducido",
    flexGrow: 1.0,
    align: "right",
    value: (r) => formatMoneyNi(r.amount_deducted),
  },
  {
    key: "totalDebt",
    label: "Deuda Total",
    flexGrow: 1.0,
    align: "right",
    value: (r) => formatMoneyNi(r.total_debt),
  },
  {
    key: "paid",
    label: "Pagado",
    flexGrow: 1.0,
    align: "right",
    value: (r) => formatMoneyNi(r.total_paid),
  },
  {
    key: "balance",
    label: "Saldo",
    flexGrow: 1.0,
    align: "right",
    value: (r) => formatMoneyNi(r.remaining_balance),
  },
  {
    key: "status",
    label: "Estado",
    flexGrow: 0.8,
    align: "center",
    value: (r) => formatPaymentStatusLabel(r.payment_status),
  },
];

export function JudicialSeizuresPdfDocument({
  rows,
  branchName,
  startDate,
  endDate,
  logoUrl,
}: JudicialSeizuresPdfDocumentProps) {
  const totalDeducted = rows.reduce((sum, r) => sum + r.amount_deducted, 0);
  const totalDebt = rows.reduce((sum, r) => sum + r.total_debt, 0);
  const totalPaid = rows.reduce((sum, r) => sum + r.total_paid, 0);
  const totalBalance = rows.reduce((sum, r) => sum + r.remaining_balance, 0);

  return (
    <TabularPayrollPdfDocument
      title="Reporte de Embargos Judiciales"
      branchName={branchName}
      periodLabel={buildPeriodSubtitle(startDate, endDate)}
      logoUrl={logoUrl}
      emptyMessage="No se encontraron embargos judiciales para los filtros seleccionados."
      columns={COLUMNS}
      rows={rows}
      getRowKey={(r, i) => `${r.deduction_id}-${i}`}
      totals={{
        label: `TOTAL (${rows.length} registros)`,
        spanCount: 4,
        values: {
          4: formatMoneyNi(totalDeducted),
          5: formatMoneyNi(totalDebt),
          6: formatMoneyNi(totalPaid),
          7: formatMoneyNi(totalBalance),
          8: "",
        },
      }}
    />
  );
}
